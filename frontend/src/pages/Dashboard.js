import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import RecipeCard from '../components/RecipeCard';
import Toast from '../components/Toast';
import { Sparkles, BookOpen, Heart, ChefHat, ArrowRight } from 'lucide-react';

const Dashboard = () => {
  const { user, api } = useAuth();
  const [recentRecipes, setRecentRecipes] = useState([]);
  const [favoriteRecipes, setFavoriteRecipes] = useState([]);
  const [stats, setStats] = useState({ recipes: 0, favorites: 0 });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [recipesRes, favoritesRes] = await Promise.all([
        api.get('/api/recipes?my_recipes=true&limit=4'),
        api.get('/api/favorites?limit=4'),
      ]);

      setRecentRecipes(recipesRes.data.recipes || []);
      setFavoriteRecipes(favoritesRes.data.recipes || []);
      setStats({
        recipes: recipesRes.data.total || 0,
        favorites: favoritesRes.data.total || 0,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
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
      fetchDashboardData();
    } catch (error) {
      setToast({ message: 'Failed to update favorite', type: 'error' });
    }
  };

  const quickActions = [
    {
      icon: Sparkles,
      title: 'Generate Recipe',
      description: 'Create a new recipe with AI',
      link: '/generate',
      color: 'bg-sage-500',
    },
    {
      icon: BookOpen,
      title: 'Browse Recipes',
      description: 'Explore community recipes',
      link: '/browse',
      color: 'bg-terracotta-500',
    },
    {
      icon: ChefHat,
      title: 'My Recipes',
      description: 'View your created recipes',
      link: '/my-recipes',
      color: 'bg-forest-700',
    },
    {
      icon: Heart,
      title: 'Favorites',
      description: 'Your saved recipes',
      link: '/favorites',
      color: 'bg-sage-600',
    },
  ];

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

  return (
    <div className="min-h-screen bg-sand-50" data-testid="dashboard-page">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-forest-900 mb-2">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-forest-600">
            What would you like to cook today?
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {quickActions.map((action, index) => (
            <Link
              key={index}
              to={action.link}
              data-testid={`quick-action-${action.title.toLowerCase().replace(' ', '-')}`}
              className="bg-white rounded-2xl p-6 border border-sand-200 shadow-sm card-hover"
            >
              <div className={`w-12 h-12 ${action.color} rounded-xl flex items-center justify-center mb-4`}>
                <action.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-heading font-semibold text-forest-900 mb-1">
                {action.title}
              </h3>
              <p className="text-sm text-forest-600">{action.description}</p>
            </Link>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-12">
          <div className="bg-sage-50 rounded-2xl p-6 border border-sage-100">
            <p className="text-sage-600 font-medium mb-1">Your Recipes</p>
            <p className="font-heading text-3xl font-bold text-sage-700">{stats.recipes}</p>
          </div>
          <div className="bg-terracotta-50 rounded-2xl p-6 border border-terracotta-500/20">
            <p className="text-terracotta-600 font-medium mb-1">Favorites</p>
            <p className="font-heading text-3xl font-bold text-terracotta-600">{stats.favorites}</p>
          </div>
        </div>

        {/* Recent Recipes */}
        {recentRecipes.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading text-2xl font-semibold text-forest-900">
                Your Recent Recipes
              </h2>
              <Link
                to="/my-recipes"
                className="flex items-center gap-1 text-sage-600 font-medium hover:text-sage-700 transition-colors"
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe._id}
                  recipe={recipe}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          </section>
        )}

        {/* Favorite Recipes */}
        {favoriteRecipes.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading text-2xl font-semibold text-forest-900">
                Your Favorites
              </h2>
              <Link
                to="/favorites"
                className="flex items-center gap-1 text-sage-600 font-medium hover:text-sage-700 transition-colors"
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {favoriteRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe._id}
                  recipe={recipe}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          </section>
        )}

        {/* Empty State */}
        {recentRecipes.length === 0 && favoriteRecipes.length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-sage-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ChefHat className="w-10 h-10 text-sage-600" />
            </div>
            <h3 className="font-heading text-xl font-semibold text-forest-900 mb-2">
              Start Your Cooking Journey
            </h3>
            <p className="text-forest-600 mb-6">
              Generate your first recipe or browse community creations.
            </p>
            <div className="flex justify-center gap-4">
              <Link to="/generate" className="btn-primary flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Generate Recipe
              </Link>
              <Link to="/browse" className="btn-secondary flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Browse Recipes
              </Link>
            </div>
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

export default Dashboard;
