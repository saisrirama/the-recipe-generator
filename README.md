# The Recipe Generator

The Recipe Generator is a full-stack web application that uses a Python/FastAPI backend and a React/TailwindCSS frontend. It allows users to generate recipes dynamically, backed by a MongoDB database and utilizing an LLM for generation.

This guide provides detailed instructions to set up and run the project locally.

## Prerequisites

Before you begin, ensure you have the following installed on your machine:
- **Node.js** (v14+ recommended) and **npm**
- **Python** (3.8+ recommended)
- **MongoDB** (running locally on port 27017, or a MongoDB Atlas connection string)

## 1. Backend Setup

The backend is built with FastAPI and uses a MongoDB database.

### Step 1.1: Navigate to the backend directory
```bash
cd backend
```

### Step 1.2: Create and activate a virtual environment (optional but recommended)
```bash
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate
```

### Step 1.3: Install dependencies
Install the required Python packages from `requirements.txt`:
```bash
pip install -r requirements.txt
```

### Step 1.4: Configure Environment Variables
Create a `.env` file in the `backend` directory. The backend looks for the following environment variables (defaults are provided if not set):

```env
# Optional: Set a secure key for JWT tokens
JWT_SECRET=your_jwt_secret_key

# Optional: Initial admin credentials
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123

# MongoDB Connection String (defaults to localhost)
MONGO_URL=mongodb://localhost:27017
DB_NAME=recipe_generator

# Frontend URL for CORS
FRONTEND_URL=http://localhost:3000

# Required: API key for the Emergent LLM integration
EMERGENT_LLM_KEY=your_llm_api_key_here
```

### Step 1.5: Run the Backend Server
Start the FastAPI server using Uvicorn:
```bash
uvicorn server:app --reload --host 0.0.0.0 --port 8000
```
The backend API will be running at `http://localhost:8000`. 
Interactive API documentation will be available at `http://localhost:8000/docs`.

## 2. Frontend Setup

The frontend is a React application styled with Tailwind CSS.

### Step 2.1: Navigate to the frontend directory
Open a new terminal window/tab from the project root and navigate to the frontend directory:
```bash
cd frontend
```

### Step 2.2: Install dependencies
Install the necessary Node.js packages:
```bash
npm install
```

### Step 2.3: Run the Frontend Development Server
Start the React development server:
```bash
npm start
```
The frontend will start and typically be available at `http://localhost:3000`.

## Typical Workflow

1. Start your local MongoDB server.
2. In Terminal 1: Navigate to `backend/`, activate your virtual environment, and run `uvicorn server:app --reload`.
3. In Terminal 2: Navigate to `frontend/` and run `npm start`.
4. Open your browser to `http://localhost:3000` to interact with the application.
