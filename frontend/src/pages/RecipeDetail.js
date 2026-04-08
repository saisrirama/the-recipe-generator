import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Toast from '../components/Toast';
import { Clock, Users, Heart, ArrowLeft, Sparkles, Edit2, Trash2, User } from 'lucide-react';

const RecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, api } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchRecipe();
  }, [id]);

  const fetchRecipe = async () => {
    try {
      const response = await api.get(`/api/recipes/${id}`);
      setRecipe(response.data);
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || 'Failed to load recipe',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      if (recipe.is_favorited) {
        await api.delete(`/api/favorites/${id}`);
        setRecipe({ ...recipe, is_favorited: false });
        setToast({ message: 'Removed from favorites', type: 'success' });
      } else {
        await api.post(`/api/favorites/${id}`);
        setRecipe({ ...recipe, is_favorited: true });
        setToast({ message: 'Added to favorites', type: 'success' });
      }
    } catch (error) {
      setToast({ message: 'Failed to update favorite', type: 'error' });
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this recipe?')) return;

    setDeleting(true);
    try {
      await api.delete(`/api/recipes/${id}`);
      setToast({ message: 'Recipe deleted successfully', type: 'success' });
      setTimeout(() => navigate('/my-recipes'), 1000);
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || 'Failed to delete recipe',
        type: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

  const totalTime = (recipe?.prep_time || 0) + (recipe?.cook_time || 0);
  const isOwner = user && recipe && user.id === recipe.user_id;

  const defaultImage = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&h=600&fit=crop';

  if (loading) {
    return (
      <div className="min-h-screen bg-sand-50">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="loader"></div>
        </div>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="min-h-screen bg-sand-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <h1 className="font-heading text-2xl font-bold text-forest-900 mb-4">
            Recipe Not Found
          </h1>
          <p className="text-forest-600 mb-8">
            The recipe you're looking for doesn't exist or has been removed.
          </p>
          <Link to="/browse" className="btn-primary">
            Browse Recipes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sand-50" data-testid="recipe-detail-page">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-forest-600 hover:text-sage-600 transition-colors mb-6"
          data-testid="back-button"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        {/* Recipe Header */}
        <div className="bg-white rounded-3xl overflow-hidden border border-sand-200 shadow-sm mb-8">
          <div className="h-64 sm:h-80 relative">
            <img
              src={recipe.image_url || defaultImage}
              alt={recipe.title}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = defaultImage; }}
            />
            {recipe.is_ai_generated && (
              <div className="absolute top-4 left-4 flex items-center gap-1 px-3 py-1.5 bg-sage-500 text-white text-sm font-medium rounded-full">
                <Sparkles className="w-4 h-4" />
                AI Generated
              </div>
            )}
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
              <div>
                <h1 className="font-heading text-2xl sm:text-3xl font-bold text-forest-900 mb-2" data-testid="recipe-title">
                  {recipe.title}
                </h1>
                {recipe.user_name && (
                  <p className="flex items-center gap-2 text-forest-600">
                    <User className="w-4 h-4" />
                    by {recipe.user_name}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleToggleFavorite}
                  data-testid="favorite-button"
                  className={`p-3 rounded-full transition-all duration-200 ${
                    recipe.is_favorited
                      ? 'text-terracotta-500 bg-terracotta-50'
                      : 'text-forest-600 bg-sand-100 hover:text-terracotta-500 hover:bg-terracotta-50'
                  }`}
                >
                  <Heart className={`w-6 h-6 ${recipe.is_favorited ? 'fill-current' : ''}`} />
                </button>
                {isOwner && (
                  <>
                    <Link
                      to={`/recipe/${id}/edit`}
                      className="p-3 rounded-full bg-sand-100 text-forest-600 hover:bg-sage-100 hover:text-sage-600 transition-all"
                      data-testid="edit-button"
                    >
                      <Edit2 className="w-6 h-6" />
                    </Link>
                    <button
                      onClick={handleDelete}
                      disabled={deleting}
                      data-testid="delete-button"
                      className="p-3 rounded-full bg-sand-100 text-forest-600 hover:bg-terracotta-50 hover:text-terracotta-500 transition-all"
                    >
                      <Trash2 className="w-6 h-6" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {recipe.description && (
              <p className="text-forest-600 mb-6">{recipe.description}</p>
            )}

            <div className="flex flex-wrap items-center gap-6 text-forest-600 mb-6">
              {totalTime > 0 && (
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  <span>{totalTime} min total</span>
                </div>
              )}
              {recipe.servings && (
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  <span>{recipe.servings} servings</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {recipe.cuisine && (
                <span className="tag">{recipe.cuisine}</span>
              )}
              {recipe.dietary_tags?.map((tag) => (
                <span key={tag} className="tag-terracotta">{tag}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Recipe Content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Ingredients */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm sticky top-24">
              <h2 className="font-heading text-xl font-semibold text-forest-900 mb-4">
                Ingredients
              </h2>
              <ul className="space-y-3">
                {recipe.ingredients?.map((ingredient, index) => (
                  <li key={index} className="flex items-start gap-3 text-forest-700">
                    <span className="w-2 h-2 bg-sage-500 rounded-full mt-2 flex-shrink-0"></span>
                    {ingredient}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Instructions */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm">
              <h2 className="font-heading text-xl font-semibold text-forest-900 mb-6">
                Instructions
              </h2>
              <ol className="space-y-6">
                {recipe.instructions?.map((instruction, index) => (
                  <li key={index} className="flex gap-4">
                    <span className="flex-shrink-0 w-10 h-10 bg-sage-100 rounded-full flex items-center justify-center text-sage-700 font-bold">
                      {index + 1}
                    </span>
                    <p className="text-forest-700 pt-2 leading-relaxed">{instruction}</p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Time Details */}
            {(recipe.prep_time || recipe.cook_time) && (
              <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm mt-8">
                <h2 className="font-heading text-xl font-semibold text-forest-900 mb-4">
                  Time Breakdown
                </h2>
                <div className="grid grid-cols-3 gap-4 text-center">
                  {recipe.prep_time && (
                    <div className="bg-sage-50 rounded-2xl p-4">
                      <p className="text-sage-600 text-sm mb-1">Prep Time</p>
                      <p className="font-heading text-xl font-bold text-sage-700">
                        {recipe.prep_time} min
                      </p>
                    </div>
                  )}
                  {recipe.cook_time && (
                    <div className="bg-terracotta-50 rounded-2xl p-4">
                      <p className="text-terracotta-600 text-sm mb-1">Cook Time</p>
                      <p className="font-heading text-xl font-bold text-terracotta-600">
                        {recipe.cook_time} min
                      </p>
                    </div>
                  )}
                  {totalTime > 0 && (
                    <div className="bg-sand-100 rounded-2xl p-4">
                      <p className="text-forest-600 text-sm mb-1">Total Time</p>
                      <p className="font-heading text-xl font-bold text-forest-700">
                        {totalTime} min
                      </p>
                    </div>
                  )}
                </div>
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

export default RecipeDetail;
