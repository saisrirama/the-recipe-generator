import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Toast from '../components/Toast';
import { Sparkles, Plus, X, Loader, Save, ChefHat } from 'lucide-react';

const RecipeGenerator = () => {
  const { api } = useAuth();
  const navigate = useNavigate();
  const [ingredients, setIngredients] = useState([]);
  const [ingredientInput, setIngredientInput] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [dietaryRestrictions, setDietaryRestrictions] = useState([]);
  const [servings, setServings] = useState(4);
  const [loading, setLoading] = useState(false);
  const [generatedRecipe, setGeneratedRecipe] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const cuisineOptions = [
    'Italian', 'Mexican', 'Chinese', 'Indian', 'Japanese', 'Thai', 'French', 
    'Mediterranean', 'American', 'Korean', 'Vietnamese', 'Greek', 'Spanish'
  ];

  const dietaryOptions = [
    'Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Keto', 
    'Low-Carb', 'Nut-Free', 'Halal', 'Kosher'
  ];

  const addIngredient = () => {
    if (ingredientInput.trim() && !ingredients.includes(ingredientInput.trim())) {
      setIngredients([...ingredients, ingredientInput.trim()]);
      setIngredientInput('');
    }
  };

  const removeIngredient = (ingredient) => {
    setIngredients(ingredients.filter((i) => i !== ingredient));
  };

  const toggleDietary = (option) => {
    if (dietaryRestrictions.includes(option)) {
      setDietaryRestrictions(dietaryRestrictions.filter((d) => d !== option));
    } else {
      setDietaryRestrictions([...dietaryRestrictions, option]);
    }
  };

  const handleGenerate = async () => {
    if (ingredients.length === 0) {
      setToast({ message: 'Please add at least one ingredient', type: 'error' });
      return;
    }

    setLoading(true);
    setGeneratedRecipe(null);

    try {
      const response = await api.post('/api/recipes/generate', {
        ingredients,
        cuisine: cuisine || null,
        dietary_restrictions: dietaryRestrictions.length > 0 ? dietaryRestrictions : null,
        servings,
      });

      setGeneratedRecipe(response.data);
      setToast({ message: 'Recipe generated successfully!', type: 'success' });
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || 'Failed to generate recipe',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecipe = async () => {
    if (!generatedRecipe) return;

    setSaving(true);
    try {
      const recipeData = {
        title: generatedRecipe.title,
        description: generatedRecipe.description,
        ingredients: generatedRecipe.ingredients,
        instructions: generatedRecipe.instructions,
        cuisine: generatedRecipe.cuisine,
        dietary_tags: generatedRecipe.dietary_tags || [],
        prep_time: generatedRecipe.prep_time,
        cook_time: generatedRecipe.cook_time,
        servings: servings,
        is_public: true,
        is_ai_generated: true,
      };

      const response = await api.post('/api/recipes', recipeData);
      setToast({ message: 'Recipe saved successfully!', type: 'success' });
      setTimeout(() => {
        navigate(`/recipe/${response.data._id}`);
      }, 1000);
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || 'Failed to save recipe',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-sand-50" data-testid="recipe-generator-page">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-forest-900 mb-2">
            AI Recipe Generator
          </h1>
          <p className="text-forest-600">
            Tell us what ingredients you have, and we'll create a delicious recipe for you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            {/* Ingredients */}
            <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm">
              <h2 className="font-heading font-semibold text-lg text-forest-900 mb-4">
                Your Ingredients
              </h2>
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={ingredientInput}
                  onChange={(e) => setIngredientInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addIngredient()}
                  className="input-field flex-1"
                  placeholder="Enter an ingredient..."
                  data-testid="ingredient-input"
                />
                <button
                  onClick={addIngredient}
                  data-testid="add-ingredient-btn"
                  className="btn-primary px-4"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {ingredients.map((ingredient) => (
                  <span
                    key={ingredient}
                    className="ingredient-tag"
                    data-testid={`ingredient-tag-${ingredient}`}
                  >
                    {ingredient}
                    <button onClick={() => removeIngredient(ingredient)}>
                      <X className="w-4 h-4" />
                    </button>
                  </span>
                ))}
              </div>
              {ingredients.length === 0 && (
                <p className="text-forest-600 text-sm mt-2">
                  Add ingredients you have available
                </p>
              )}
            </div>

            {/* Cuisine Selection */}
            <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm">
              <h2 className="font-heading font-semibold text-lg text-forest-900 mb-4">
                Cuisine Type (Optional)
              </h2>
              <select
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="input-field"
                data-testid="cuisine-select"
              >
                <option value="">Any cuisine</option>
                {cuisineOptions.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Dietary Restrictions */}
            <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm">
              <h2 className="font-heading font-semibold text-lg text-forest-900 mb-4">
                Dietary Restrictions (Optional)
              </h2>
              <div className="flex flex-wrap gap-2">
                {dietaryOptions.map((option) => (
                  <button
                    key={option}
                    onClick={() => toggleDietary(option)}
                    data-testid={`dietary-${option.toLowerCase().replace(' ', '-')}`}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                      dietaryRestrictions.includes(option)
                        ? 'bg-sage-500 text-white'
                        : 'bg-sand-100 text-forest-700 hover:bg-sand-200'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {/* Servings */}
            <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm">
              <h2 className="font-heading font-semibold text-lg text-forest-900 mb-4">
                Servings
              </h2>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setServings(Math.max(1, servings - 1))}
                  className="w-10 h-10 rounded-full bg-sand-100 text-forest-700 font-bold hover:bg-sand-200 transition-colors"
                  data-testid="decrease-servings-btn"
                >
                  -
                </button>
                <span className="text-xl font-semibold text-forest-900 w-8 text-center" data-testid="servings-value">
                  {servings}
                </span>
                <button
                  onClick={() => setServings(servings + 1)}
                  className="w-10 h-10 rounded-full bg-sand-100 text-forest-700 font-bold hover:bg-sand-200 transition-colors"
                  data-testid="increase-servings-btn"
                >
                  +
                </button>
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={loading || ingredients.length === 0}
              data-testid="generate-recipe-btn"
              className="w-full btn-primary py-4 flex items-center justify-center gap-2 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Recipe
                </>
              )}
            </button>
          </div>

          {/* Result Section */}
          <div>
            {loading && (
              <div className="bg-white rounded-3xl p-12 border border-sand-200 shadow-sm text-center">
                <div className="w-16 h-16 bg-sage-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ChefHat className="w-8 h-8 text-sage-600 animate-bounce" />
                </div>
                <h3 className="font-heading text-xl font-semibold text-forest-900 mb-2">
                  Creating Your Recipe
                </h3>
                <p className="text-forest-600">
                  Our AI chef is crafting something delicious...
                </p>
              </div>
            )}

            {generatedRecipe && !loading && (
              <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm" data-testid="generated-recipe">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="tag flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        AI Generated
                      </span>
                    </div>
                    <h2 className="font-heading text-2xl font-bold text-forest-900">
                      {generatedRecipe.title}
                    </h2>
                  </div>
                  <button
                    onClick={handleSaveRecipe}
                    disabled={saving}
                    data-testid="save-recipe-btn"
                    className="btn-secondary flex items-center gap-2"
                  >
                    {saving ? (
                      <Loader className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Save Recipe
                  </button>
                </div>

                {generatedRecipe.description && (
                  <p className="text-forest-600 mb-6">{generatedRecipe.description}</p>
                )}

                <div className="flex flex-wrap gap-4 mb-6 text-sm">
                  {generatedRecipe.prep_time && (
                    <span className="text-forest-600">
                      Prep: <strong>{generatedRecipe.prep_time} min</strong>
                    </span>
                  )}
                  {generatedRecipe.cook_time && (
                    <span className="text-forest-600">
                      Cook: <strong>{generatedRecipe.cook_time} min</strong>
                    </span>
                  )}
                  <span className="text-forest-600">
                    Servings: <strong>{servings}</strong>
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  {generatedRecipe.cuisine && (
                    <span className="tag">{generatedRecipe.cuisine}</span>
                  )}
                  {generatedRecipe.dietary_tags?.map((tag) => (
                    <span key={tag} className="tag-terracotta">{tag}</span>
                  ))}
                </div>

                <div className="mb-6">
                  <h3 className="font-heading font-semibold text-lg text-forest-900 mb-3">
                    Ingredients
                  </h3>
                  <ul className="space-y-2">
                    {generatedRecipe.ingredients?.map((ingredient, index) => (
                      <li key={index} className="flex items-start gap-2 text-forest-700">
                        <span className="w-2 h-2 bg-sage-500 rounded-full mt-2 flex-shrink-0"></span>
                        {ingredient}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-heading font-semibold text-lg text-forest-900 mb-3">
                    Instructions
                  </h3>
                  <ol className="space-y-4">
                    {generatedRecipe.instructions?.map((instruction, index) => (
                      <li key={index} className="flex gap-4">
                        <span className="flex-shrink-0 w-8 h-8 bg-sage-100 rounded-full flex items-center justify-center text-sage-700 font-semibold">
                          {index + 1}
                        </span>
                        <p className="text-forest-700 pt-1">{instruction}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}

            {!generatedRecipe && !loading && (
              <div className="bg-white rounded-3xl p-12 border border-sand-200 shadow-sm text-center">
                <div className="w-16 h-16 bg-sage-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-sage-600" />
                </div>
                <h3 className="font-heading text-xl font-semibold text-forest-900 mb-2">
                  Ready to Create
                </h3>
                <p className="text-forest-600">
                  Add your ingredients and click generate to create a unique recipe.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default RecipeGenerator;
