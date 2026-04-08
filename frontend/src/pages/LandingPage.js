import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ChefHat, Sparkles, BookOpen, Heart, Clock, Search, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: Sparkles,
      title: 'AI-Powered Recipes',
      description: 'Enter your ingredients and let AI create unique, delicious recipes tailored to your preferences.',
    },
    {
      icon: Search,
      title: 'Smart Search',
      description: 'Find recipes by cuisine, dietary restrictions, ingredients, or cooking time.',
    },
    {
      icon: Heart,
      title: 'Save Favorites',
      description: 'Bookmark your favorite recipes and build your personal cookbook collection.',
    },
    {
      icon: Clock,
      title: 'Quick & Easy',
      description: 'Get complete recipes with prep times, cook times, and step-by-step instructions.',
    },
  ];

  return (
    <div className="min-h-screen bg-sand-50">
      {/* Navigation */}
      <nav className="absolute top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <ChefHat className="w-6 h-6 text-white" />
              </div>
              <span className="font-heading font-bold text-xl text-white">RecipeAI</span>
            </div>
            <div className="flex items-center gap-4">
              {user ? (
                <Link
                  to="/dashboard"
                  data-testid="go-to-dashboard-btn"
                  className="bg-white text-sage-600 font-medium px-5 py-2.5 rounded-full hover:bg-sand-100 transition-all"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    data-testid="landing-login-btn"
                    className="text-white font-medium hover:text-sand-100 transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    data-testid="landing-register-btn"
                    className="bg-white text-sage-600 font-medium px-5 py-2.5 rounded-full hover:bg-sand-100 transition-all"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              'url(https://images.unsplash.com/photo-1760445530191-55f1d7a8cfd6?w=1920&h=1080&fit=crop)',
          }}
        >
          <div className="absolute inset-0 hero-overlay"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="max-w-2xl">
            <p className="text-sage-100 font-semibold uppercase tracking-widest text-sm mb-4 animate-fade-in">
              AI-Powered Recipe Generator
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6 animate-fade-in-delay-1">
              Create Delicious Recipes with What You Have
            </h1>
            <p className="text-xl text-sand-100 mb-8 animate-fade-in-delay-2">
              Transform your ingredients into culinary masterpieces. Our AI chef helps you discover
              new recipes based on what's in your kitchen.
            </p>
            <div className="flex flex-wrap gap-4 animate-fade-in-delay-3">
              <Link
                to={user ? '/generate' : '/register'}
                data-testid="hero-cta-btn"
                className="btn-primary flex items-center gap-2 text-lg"
              >
                <Sparkles className="w-5 h-5" />
                Start Generating
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/browse"
                data-testid="hero-browse-btn"
                className="bg-white/10 backdrop-blur-sm text-white font-medium px-6 py-3 rounded-full hover:bg-white/20 transition-all flex items-center gap-2 text-lg"
              >
                <BookOpen className="w-5 h-5" />
                Browse Recipes
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-sage-600 font-semibold uppercase tracking-widest text-sm mb-3">
              Why Choose RecipeAI
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-forest-900">
              Cook Smarter, Not Harder
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-sand-50 rounded-3xl p-8 text-center card-hover"
              >
                <div className="w-14 h-14 bg-sage-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <feature.icon className="w-7 h-7 text-sage-600" />
                </div>
                <h3 className="font-heading font-semibold text-lg text-forest-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-forest-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 bg-sand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-sage-600 font-semibold uppercase tracking-widest text-sm mb-3">
              How It Works
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-forest-900">
              Three Simple Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Add Your Ingredients',
                description: 'Tell us what ingredients you have on hand.',
                image: 'https://images.unsplash.com/photo-1771995356656-3a5e975318e9?w=400&h=300&fit=crop',
              },
              {
                step: '02',
                title: 'Set Preferences',
                description: 'Choose cuisine type and dietary restrictions.',
                image: 'https://images.unsplash.com/photo-1763867641064-ede1720da844?w=400&h=300&fit=crop',
              },
              {
                step: '03',
                title: 'Get Your Recipe',
                description: 'Receive a complete, customized recipe instantly.',
                image: 'https://images.pexels.com/photos/4781442/pexels-photo-4781442.jpeg?w=400&h=300&fit=crop',
              },
            ].map((item, index) => (
              <div key={index} className="bg-white rounded-3xl overflow-hidden shadow-sm card-hover">
                <div className="h-48 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <span className="text-sage-500 font-heading font-bold text-3xl">{item.step}</span>
                  <h3 className="font-heading font-semibold text-lg text-forest-900 mt-2 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-forest-600">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-sage-500">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to Transform Your Cooking?
          </h2>
          <p className="text-sage-100 text-lg mb-8">
            Join thousands of home cooks who are already creating amazing dishes with RecipeAI.
          </p>
          <Link
            to={user ? '/generate' : '/register'}
            data-testid="cta-register-btn"
            className="inline-flex items-center gap-2 bg-white text-sage-600 font-semibold px-8 py-4 rounded-full hover:bg-sand-100 transition-all text-lg"
          >
            Get Started Free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-forest-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-sage-500 rounded-xl flex items-center justify-center">
                <ChefHat className="w-6 h-6 text-white" />
              </div>
              <span className="font-heading font-bold text-xl text-white">RecipeAI</span>
            </div>
            <p className="text-forest-600 text-sm">
              © 2026 RecipeAI. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
