import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import RecipeCard from '../components/RecipeCard';
import Toast from '../components/Toast';
import { Search, Filter, X, ChefHat } from 'lucide-react';

const BrowseRecipes = () => {
  const { user, api } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [cuisine, setCuisine] = useState(searchParams.get('cuisine') || '');
  const [dietaryTag, setDietaryTag] = useState(searchParams.get('dietary') || '');
  const [filters, setFilters] = useState({ cuisines: [], dietary_tags: [] });
  const [showFilters, setShowFilters] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchFilters();
  }, []);

  useEffect(() => {
    fetchRecipes();
  }, [page, searchParams]);

  const fetchFilters = async () => {
    try {
      const response = await api.get('/api/filters');
      setFilters(response.data);
    } catch (error) {
      console.error('Error fetching filters:', error);
    }
  };

  const fetchRecipes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', 12);
      
      const searchParam = searchParams.get('search');
      const cuisineParam = searchParams.get('cuisine');
      const dietaryParam = searchParams.get('dietary');
      
      if (searchParam) params.append('search', searchParam);
      if (cuisineParam) params.append('cuisine', cuisineParam);
      if (dietaryParam) params.append('dietary_tag', dietaryParam);

      const response = await api.get(`/api/recipes?${params.toString()}`);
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

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (cuisine) params.set('cuisine', cuisine);
    if (dietaryTag) params.set('dietary', dietaryTag);
    setSearchParams(params);
    setPage(1);
  };

  const clearFilters = () => {
    setSearch('');
    setCuisine('');
    setDietaryTag('');
    setSearchParams({});
    setPage(1);
  };

  const handleToggleFavorite = async (recipeId, isFavorited) => {
    if (!user) {
      setToast({ message: 'Please login to save favorites', type: 'error' });
      return;
    }

    try {
      if (isFavorited) {
        await api.delete(`/api/favorites/${recipeId}`);
        setToast({ message: 'Removed from favorites', type: 'success' });
      } else {
        await api.post(`/api/favorites/${recipeId}`);
        setToast({ message: 'Added to favorites', type: 'success' });
      }
      // Update local state
      setRecipes(recipes.map(r => 
        r._id === recipeId ? { ...r, is_favorited: !isFavorited } : r
      ));
    } catch (error) {
      setToast({ message: 'Failed to update favorite', type: 'error' });
    }
  };

  const hasActiveFilters = searchParams.get('search') || searchParams.get('cuisine') || searchParams.get('dietary');

  return (
    <div className="min-h-screen bg-sand-50" data-testid="browse-recipes-page">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-forest-900 mb-2">
            Browse Recipes
          </h1>
          <p className="text-forest-600">
            Discover delicious recipes from our community
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm mb-8">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-forest-600" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-12"
                placeholder="Search recipes..."
                data-testid="search-input"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-sand-200 text-forest-700 hover:bg-sand-100 transition-colors md:w-auto"
              data-testid="filter-toggle-btn"
            >
              <Filter className="w-5 h-5" />
              Filters
            </button>
            <button type="submit" className="btn-primary" data-testid="search-btn">
              Search
            </button>
          </form>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-sand-200 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-forest-700 font-medium mb-2">Cuisine</label>
                <select
                  value={cuisine}
                  onChange={(e) => setCuisine(e.target.value)}
                  className="input-field"
                  data-testid="cuisine-filter"
                >
                  <option value="">All cuisines</option>
                  {filters.cuisines.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-forest-700 font-medium mb-2">Dietary</label>
                <select
                  value={dietaryTag}
                  onChange={(e) => setDietaryTag(e.target.value)}
                  className="input-field"
                  data-testid="dietary-filter"
                >
                  <option value="">All dietary options</option>
                  {filters.dietary_tags.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Active Filters */}
          {hasActiveFilters && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-sm text-forest-600">Active filters:</span>
              {searchParams.get('search') && (
                <span className="tag flex items-center gap-1">
                  Search: {searchParams.get('search')}
                </span>
              )}
              {searchParams.get('cuisine') && (
                <span className="tag flex items-center gap-1">
                  Cuisine: {searchParams.get('cuisine')}
                </span>
              )}
              {searchParams.get('dietary') && (
                <span className="tag-terracotta flex items-center gap-1">
                  Dietary: {searchParams.get('dietary')}
                </span>
              )}
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 text-sm text-terracotta-500 hover:text-terracotta-600"
                data-testid="clear-filters-btn"
              >
                <X className="w-4 h-4" />
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Results */}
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
                  showFavorite={!!user}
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
                  data-testid="prev-page-btn"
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
                  data-testid="next-page-btn"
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
              No Recipes Found
            </h3>
            <p className="text-forest-600 mb-6">
              {hasActiveFilters
                ? 'Try adjusting your filters or search terms.'
                : 'Be the first to share a recipe!'}
            </p>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="btn-primary">
                Clear Filters
              </button>
            )}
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

export default BrowseRecipes;
