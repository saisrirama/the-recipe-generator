import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import RecipeCard from '../components/RecipeCard';
import Toast from '../components/Toast';
import { ChefHat, Sparkles } from 'lucide-react';

const MyRecipes = () => {
  const { api } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchMyRecipes();
  }, [page]);

  const fetchMyRecipes = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/api/recipes?my_recipes=true&page=${page}&limit=12`);
      setRecipes(response.data.recipes || []);
      setTotalPages(response.data.pages || 1);
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || 'Failed to load recipes',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async (recipeId, isFavorited) => {
    try {
      if (isFavorited) {
        await api.delete(`/api/favorites/${recipeId}`);
        setToast({ message: 'Removed from favorites', type: 'success' });
      } else {
        await api.post(`/api/favorites/${recipeId}`);
        setToast({ message: 'Added to favorites', type: 'success' });
      }
      setRecipes(recipes.map(r => 
        r._id === recipeId ? { ...r, is_favorited: !isFavorited } : r
      ));
    } catch (error) {
      setToast({ message: 'Failed to update favorite', type: 'error' });
    }
  };

  return (
    <div className="min-h-screen bg-sand-50" data-testid="my-recipes-page">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-sage-100 rounded-xl flex items-center justify-center">
                <ChefHat className="w-5 h-5 text-sage-600" />
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl font-bold text-forest-900">
                My Recipes
              </h1>
            </div>
            <p className="text-forest-600">
              Recipes you've created and generated
            </p>
          </div>
          <Link
            to="/generate"
            className="btn-primary flex items-center gap-2 sm:w-auto justify-center"
            data-testid="create-recipe-btn"
          >
            <Sparkles className="w-5 h-5" />
            Generate New Recipe
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="loader"></div>
          </div>
        ) : recipes.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {recipes.map((recipe) => (
                <RecipeCard
                  key={recipe._id}
                  recipe={recipe}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-12">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-xl bg-white border border-sand-200 text-forest-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-sand-100 transition-colors"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-forest-600">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 rounded-xl bg-white border border-sand-200 text-forest-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-sand-100 transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-sage-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ChefHat className="w-10 h-10 text-sage-600" />
            </div>
            <h3 className="font-heading text-xl font-semibold text-forest-900 mb-2">
              No Recipes Yet
            </h3>
            <p className="text-forest-600 mb-6">
              Generate your first recipe with AI!
            </p>
            <Link to="/generate" className="btn-primary flex items-center gap-2 inline-flex">
              <Sparkles className="w-5 h-5" />
              Generate Recipe
            </Link>
          </div>
        )}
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

export default MyRecipes;
