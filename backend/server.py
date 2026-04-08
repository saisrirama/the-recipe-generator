from dotenv import load_dotenv
load_dotenv()

import os
import bcrypt
import jwt
import secrets
from datetime import datetime, timezone, timedelta
from typing import Optional, List
from bson import ObjectId
from fastapi import FastAPI, HTTPException, Request, Response, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field
from motor.motor_asyncio import AsyncIOMotorClient
from contextlib import asynccontextmanager
from emergentintegrations.llm.chat import LlmChat, UserMessage

# JWT Configuration
JWT_ALGORITHM = "HS256"

def get_jwt_secret() -> str:
    return os.environ.get("JWT_SECRET", "fallback-secret-key-change-in-production")

# Password hashing
def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

# JWT Token Management
def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id, 
        "email": email, 
        "exp": datetime.now(timezone.utc) + timedelta(minutes=15), 
        "type": "access"
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id, 
        "exp": datetime.now(timezone.utc) + timedelta(days=7), 
        "type": "refresh"
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

# Database
db_client: AsyncIOMotorClient = None
db = None

async def get_db():
    return db

# Auth Helper
async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user["_id"] = str(user["_id"])
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Optional auth helper
async def get_optional_user(request: Request) -> Optional[dict]:
    try:
        return await get_current_user(request)
    except HTTPException:
        return None

# Brute Force Protection
async def check_brute_force(identifier: str):
    attempt = await db.login_attempts.find_one({"identifier": identifier})
    if attempt and attempt.get("count", 0) >= 5:
        lockout_time = attempt.get("locked_until")
        if lockout_time and datetime.now(timezone.utc) < lockout_time:
            raise HTTPException(status_code=429, detail="Too many failed attempts. Try again later.")
        else:
            await db.login_attempts.delete_one({"identifier": identifier})

async def record_failed_attempt(identifier: str):
    attempt = await db.login_attempts.find_one({"identifier": identifier})
    if attempt:
        new_count = attempt.get("count", 0) + 1
        update = {"$set": {"count": new_count}}
        if new_count >= 5:
            update["$set"]["locked_until"] = datetime.now(timezone.utc) + timedelta(minutes=15)
        await db.login_attempts.update_one({"identifier": identifier}, update)
    else:
        await db.login_attempts.insert_one({"identifier": identifier, "count": 1})

async def clear_failed_attempts(identifier: str):
    await db.login_attempts.delete_one({"identifier": identifier})

# Admin Seeding
async def seed_admin():
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@example.com").lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        hashed = hash_password(admin_password)
        await db.users.insert_one({
            "email": admin_email, 
            "password_hash": hashed, 
            "name": "Admin", 
            "role": "admin", 
            "created_at": datetime.now(timezone.utc)
        })
        print(f"Admin user created: {admin_email}")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password)}})
        print(f"Admin password updated: {admin_email}")
    
    # Write test credentials
    os.makedirs("/app/memory", exist_ok=True)
    with open("/app/memory/test_credentials.md", "w") as f:
        f.write("# Test Credentials\n\n")
        f.write("## Admin Account\n")
        f.write(f"- Email: {admin_email}\n")
        f.write(f"- Password: {admin_password}\n")
        f.write("- Role: admin\n\n")
        f.write("## Auth Endpoints\n")
        f.write("- POST /api/auth/register\n")
        f.write("- POST /api/auth/login\n")
        f.write("- POST /api/auth/logout\n")
        f.write("- GET /api/auth/me\n")
        f.write("- POST /api/auth/refresh\n")

# Lifespan
@asynccontextmanager
async def lifespan(app: FastAPI):
    global db_client, db
    mongo_url = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
    db_name = os.environ.get("DB_NAME", "recipe_generator")
    db_client = AsyncIOMotorClient(mongo_url)
    db = db_client[db_name]
    
    # Create indexes
    await db.users.create_index("email", unique=True)
    await db.recipes.create_index("user_id")
    await db.recipes.create_index("is_public")
    await db.recipes.create_index([("title", "text"), ("ingredients", "text"), ("cuisine", "text")])
    await db.favorites.create_index([("user_id", 1), ("recipe_id", 1)], unique=True)
    await db.login_attempts.create_index("identifier")
    await db.password_reset_tokens.create_index("expires_at", expireAfterSeconds=0)
    
    await seed_admin()
    print("Database connected and indexes created")
    yield
    db_client.close()

app = FastAPI(title="Recipe Generator API", lifespan=lifespan)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ.get("FRONTEND_URL", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Models
class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    name: str = Field(..., min_length=1)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class RecipeGenerate(BaseModel):
    ingredients: List[str]
    cuisine: Optional[str] = None
    dietary_restrictions: Optional[List[str]] = None
    servings: Optional[int] = 4

class RecipeCreate(BaseModel):
    title: str
    description: Optional[str] = None
    ingredients: List[str]
    instructions: List[str]
    cuisine: Optional[str] = None
    dietary_tags: Optional[List[str]] = []
    prep_time: Optional[int] = None
    cook_time: Optional[int] = None
    servings: Optional[int] = 4
    image_url: Optional[str] = None
    is_public: bool = True
    is_ai_generated: bool = False

class RecipeUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    ingredients: Optional[List[str]] = None
    instructions: Optional[List[str]] = None
    cuisine: Optional[str] = None
    dietary_tags: Optional[List[str]] = None
    prep_time: Optional[int] = None
    cook_time: Optional[int] = None
    servings: Optional[int] = None
    image_url: Optional[str] = None
    is_public: Optional[bool] = None

# Health Check
@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# Auth Endpoints
@app.post("/api/auth/register")
async def register(user_data: UserRegister, response: Response, request: Request):
    email = user_data.email.lower()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed = hash_password(user_data.password)
    user_doc = {
        "email": email,
        "password_hash": hashed,
        "name": user_data.name,
        "role": "user",
        "created_at": datetime.now(timezone.utc)
    }
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)
    
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=900, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    return {"id": user_id, "email": email, "name": user_data.name, "role": "user"}

@app.post("/api/auth/login")
async def login(user_data: UserLogin, response: Response, request: Request):
    email = user_data.email.lower()
    client_ip = request.client.host if request.client else "unknown"
    identifier = f"{client_ip}:{email}"
    
    await check_brute_force(identifier)
    
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(user_data.password, user["password_hash"]):
        await record_failed_attempt(identifier)
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    await clear_failed_attempts(identifier)
    
    user_id = str(user["_id"])
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=900, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    return {"id": user_id, "email": email, "name": user.get("name", ""), "role": user.get("role", "user")}

@app.post("/api/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"message": "Logged out successfully"}

@app.get("/api/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    return user

@app.post("/api/auth/refresh")
async def refresh_token(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        
        user_id = str(user["_id"])
        access_token = create_access_token(user_id, user["email"])
        response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=900, path="/")
        
        return {"message": "Token refreshed"}
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Refresh token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

# AI Recipe Generation
@app.post("/api/recipes/generate")
async def generate_recipe(data: RecipeGenerate, user: dict = Depends(get_current_user)):
    api_key = os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="AI service not configured")
    
    ingredients_str = ", ".join(data.ingredients)
    dietary_str = ", ".join(data.dietary_restrictions) if data.dietary_restrictions else "none"
    cuisine_str = data.cuisine if data.cuisine else "any"
    
    prompt = f"""Generate a detailed recipe with the following requirements:
- Ingredients available: {ingredients_str}
- Cuisine type: {cuisine_str}
- Dietary restrictions: {dietary_str}
- Servings: {data.servings}

Please provide the recipe in the following JSON format:
{{
    "title": "Recipe Name",
    "description": "Brief description of the dish",
    "ingredients": ["ingredient 1 with quantity", "ingredient 2 with quantity"],
    "instructions": ["Step 1", "Step 2", "Step 3"],
    "prep_time": 15,
    "cook_time": 30,
    "cuisine": "Cuisine Type",
    "dietary_tags": ["tag1", "tag2"]
}}

Only respond with the JSON, no additional text."""

    try:
        chat = LlmChat(
            api_key=api_key,
            session_id=f"recipe-gen-{user['_id']}-{datetime.now().timestamp()}",
            system_message="You are a professional chef and recipe creator. Generate detailed, delicious recipes based on available ingredients."
        ).with_model("openai", "gpt-5.2")
        
        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        # Parse the JSON response
        import json
        # Clean the response - remove markdown code blocks if present
        response_text = response.strip()
        if response_text.startswith("```"):
            response_text = response_text.split("```")[1]
            if response_text.startswith("json"):
                response_text = response_text[4:]
        response_text = response_text.strip()
        
        recipe_data = json.loads(response_text)
        recipe_data["is_ai_generated"] = True
        recipe_data["servings"] = data.servings
        
        return recipe_data
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Failed to parse AI response")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")

# Recipe CRUD
@app.post("/api/recipes")
async def create_recipe(recipe: RecipeCreate, user: dict = Depends(get_current_user)):
    recipe_doc = {
        "user_id": user["_id"],
        "user_name": user.get("name", ""),
        "title": recipe.title,
        "description": recipe.description,
        "ingredients": recipe.ingredients,
        "instructions": recipe.instructions,
        "cuisine": recipe.cuisine,
        "dietary_tags": recipe.dietary_tags or [],
        "prep_time": recipe.prep_time,
        "cook_time": recipe.cook_time,
        "servings": recipe.servings,
        "image_url": recipe.image_url,
        "is_public": recipe.is_public,
        "is_ai_generated": recipe.is_ai_generated,
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc)
    }
    result = await db.recipes.insert_one(recipe_doc)
    recipe_doc["_id"] = str(result.inserted_id)
    return recipe_doc

@app.get("/api/recipes")
async def get_recipes(
    request: Request,
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
    search: Optional[str] = None,
    cuisine: Optional[str] = None,
    dietary_tag: Optional[str] = None,
    my_recipes: bool = False
):
    user = await get_optional_user(request)
    skip = (page - 1) * limit
    
    query = {}
    
    if my_recipes and user:
        query["user_id"] = user["_id"]
    else:
        query["is_public"] = True
    
    if search:
        query["$text"] = {"$search": search}
    
    if cuisine:
        query["cuisine"] = {"$regex": cuisine, "$options": "i"}
    
    if dietary_tag:
        query["dietary_tags"] = {"$in": [dietary_tag]}
    
    total = await db.recipes.count_documents(query)
    cursor = db.recipes.find(query).sort("created_at", -1).skip(skip).limit(limit)
    recipes = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        recipes.append(doc)
    
    return {
        "recipes": recipes,
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit
    }

@app.get("/api/recipes/{recipe_id}")
async def get_recipe(recipe_id: str, request: Request):
    user = await get_optional_user(request)
    
    try:
        recipe = await db.recipes.find_one({"_id": ObjectId(recipe_id)})
    except:
        raise HTTPException(status_code=400, detail="Invalid recipe ID")
    
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found")
    
    # Check access
    if not recipe.get("is_public") and (not user or user["_id"] != recipe["user_id"]):
        raise HTTPException(status_code=403, detail="Access denied")
    
    recipe["_id"] = str(recipe["_id"])
    
    # Check if favorited by current user
    if user:
        favorite = await db.favorites.find_one({
            "user_id": user["_id"],
            "recipe_id": recipe_id
        })
        recipe["is_favorited"] = favorite is not None
    else:
        recipe["is_favorited"] = False
    
    return recipe

@app.put("/api/recipes/{recipe_id}")
async def update_recipe(recipe_id: str, recipe: RecipeUpdate, user: dict = Depends(get_current_user)):
    try:
        existing = await db.recipes.find_one({"_id": ObjectId(recipe_id)})
    except:
        raise HTTPException(status_code=400, detail="Invalid recipe ID")
    
    if not existing:
        raise HTTPException(status_code=404, detail="Recipe not found")
    
    if existing["user_id"] != user["_id"]:
        raise HTTPException(status_code=403, detail="Not authorized to edit this recipe")
    
    update_data = {k: v for k, v in recipe.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc)
    
    await db.recipes.update_one({"_id": ObjectId(recipe_id)}, {"$set": update_data})
    
    updated = await db.recipes.find_one({"_id": ObjectId(recipe_id)})
    updated["_id"] = str(updated["_id"])
    return updated

@app.delete("/api/recipes/{recipe_id}")
async def delete_recipe(recipe_id: str, user: dict = Depends(get_current_user)):
    try:
        existing = await db.recipes.find_one({"_id": ObjectId(recipe_id)})
    except:
        raise HTTPException(status_code=400, detail="Invalid recipe ID")
    
    if not existing:
        raise HTTPException(status_code=404, detail="Recipe not found")
    
    if existing["user_id"] != user["_id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to delete this recipe")
    
    await db.recipes.delete_one({"_id": ObjectId(recipe_id)})
    await db.favorites.delete_many({"recipe_id": recipe_id})
    
    return {"message": "Recipe deleted successfully"}

# Favorites
@app.post("/api/favorites/{recipe_id}")
async def add_favorite(recipe_id: str, user: dict = Depends(get_current_user)):
    try:
        recipe = await db.recipes.find_one({"_id": ObjectId(recipe_id)})
    except:
        raise HTTPException(status_code=400, detail="Invalid recipe ID")
    
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found")
    
    existing = await db.favorites.find_one({
        "user_id": user["_id"],
        "recipe_id": recipe_id
    })
    
    if existing:
        return {"message": "Already favorited"}
    
    await db.favorites.insert_one({
        "user_id": user["_id"],
        "recipe_id": recipe_id,
        "created_at": datetime.now(timezone.utc)
    })
    
    return {"message": "Added to favorites"}

@app.delete("/api/favorites/{recipe_id}")
async def remove_favorite(recipe_id: str, user: dict = Depends(get_current_user)):
    result = await db.favorites.delete_one({
        "user_id": user["_id"],
        "recipe_id": recipe_id
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Favorite not found")
    
    return {"message": "Removed from favorites"}

@app.get("/api/favorites")
async def get_favorites(
    user: dict = Depends(get_current_user),
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50)
):
    skip = (page - 1) * limit
    
    # Get favorite recipe IDs
    favorites_cursor = db.favorites.find({"user_id": user["_id"]}).sort("created_at", -1).skip(skip).limit(limit)
    recipe_ids = []
    async for fav in favorites_cursor:
        recipe_ids.append(ObjectId(fav["recipe_id"]))
    
    total = await db.favorites.count_documents({"user_id": user["_id"]})
    
    # Get recipes
    recipes = []
    if recipe_ids:
        cursor = db.recipes.find({"_id": {"$in": recipe_ids}})
        async for doc in cursor:
            doc["_id"] = str(doc["_id"])
            doc["is_favorited"] = True
            recipes.append(doc)
    
    return {
        "recipes": recipes,
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit
    }

# Get cuisines and dietary tags for filters
@app.get("/api/filters")
async def get_filters():
    cuisines = await db.recipes.distinct("cuisine", {"is_public": True, "cuisine": {"$ne": None}})
    dietary_tags = await db.recipes.distinct("dietary_tags", {"is_public": True})
    
    return {
        "cuisines": [c for c in cuisines if c],
        "dietary_tags": [t for t in dietary_tags if t]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
