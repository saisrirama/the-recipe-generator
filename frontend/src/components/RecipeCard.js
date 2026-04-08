import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Users, Heart, Sparkles } from 'lucide-react';

const RecipeCard = ({ recipe, onToggleFavorite, showFavorite = true }) => {
  const totalTime = (recipe.prep_time || 0) + (recipe.cook_time || 0);
  
  const defaultImage = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop';

  return (
    <div className="bg-white rounded-3xl border border-sand-200 shadow-sm overflow-hidden card-hover" data-testid={`recipe-card-${recipe._id}`}>
      <Link to={`/recipe/${recipe._id}`}>
        <div className="recipe-image-container">
          <img
            src={recipe.image_url || defaultImage}
            alt={recipe.title}
            onError={(e) => { e.target.src = defaultImage; }}
          />
          {recipe.is_ai_generated && (
            <div className="absolute top-3 left-3 flex items-center gap-1 px-2 py-1 bg-sage-500 text-white text-xs font-medium rounded-full">
              <Sparkles className="w-3 h-3" />
              AI Generated
            </div>
          )}
        </div>
      </Link>
      
      <div className="p-5">
        <Link to={`/recipe/${recipe._id}`}>
          <h3 className="font-heading font-semibold text-lg text-forest-900 mb-2 line-clamp-2 hover:text-sage-600 transition-colors">
            {recipe.title}
          </h3>
        </Link>
        
        {recipe.description && (
          <p className="text-forest-600 text-sm mb-3 line-clamp-2">{recipe.description}</p>
        )}
        
        <div className="flex items-center gap-4 text-sm text-forest-600 mb-3">
          {totalTime > 0 && (
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{totalTime} min</span>
            </div>
          )}
          {recipe.servings && (
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{recipe.servings} servings</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {recipe.cuisine && (
              <span className="tag">{recipe.cuisine}</span>
            )}
            {recipe.dietary_tags?.slice(0, 1).map((tag) => (
              <span key={tag} className="tag-terracotta">{tag}</span>
            ))}
          </div>
          
          {showFavorite && onToggleFavorite && (
            <button
              onClick={(e) => {
                e.preventDefault();
                onToggleFavorite(recipe._id, recipe.is_favorited);
              }}
              data-testid={`favorite-btn-${recipe._id}`}
              className={`p-2 rounded-full transition-all duration-200 ${
                recipe.is_favorited
                  ? 'text-terracotta-500 bg-terracotta-50'
                  : 'text-forest-600 hover:text-terracotta-500 hover:bg-terracotta-50'
              }`}
            >
              <Heart className={`w-5 h-5 ${recipe.is_favorited ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;
