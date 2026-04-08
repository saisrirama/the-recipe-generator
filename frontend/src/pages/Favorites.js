import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import RecipeCard from '../components/RecipeCard';
import Toast from '../components/Toast';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const Favorites = () => {
  const { api } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchFavorites();
  }, [page]);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/api/favorites?page=${page}&limit=12`);
      setRecipes(response.data.recipes || []);
      setTotalPages(response.data.pages || 1);
    } catch (error) {
      setToast({
        message: error.response?.data?.detail || 'Failed to load favorites',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (recipeId) => {
    try {
      await api.delete(`/api/favorites/${recipeId}`);
      setRecipes(recipes.filter(r => r._id !== recipeId));
      setToast({ message: 'Removed from favorites', type: 'success' });
    } catch (error) {
      setToast({ message: 'Failed to remove favorite', type: 'error' });
    }
  };

  return (
    <div className="min-h-screen bg-sand-50" data-testid="favorites-page">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-terracotta-50 rounded-xl flex items-center justify-center">
              <Heart className="w-5 h-5 text-terracotta-500" />
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-forest-900">
              Your Favorites
            </h1>
          </div>
          <p className="text-forest-600">
            Recipes you've saved for later
          </p>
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
                  onToggleFavorite={handleRemoveFavorite}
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
            <div className="w-20 h-20 bg-terracotta-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="w-10 h-10 text-terracotta-500" />
            </div>
            <h3 className="font-heading text-xl font-semibold text-forest-900 mb-2">
              No Favorites Yet
            </h3>
            <p className="text-forest-600 mb-6">
              Start exploring and save recipes you love!
            </p>
            <Link to="/browse" className="btn-primary">
              Browse Recipes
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

export default Favorites;
