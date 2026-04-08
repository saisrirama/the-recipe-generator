import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, ChefHat, LogOut, User, Heart, BookOpen, Sparkles, Home } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = user
    ? [
        { path: '/dashboard', label: 'Dashboard', icon: Home },
        { path: '/generate', label: 'Generate', icon: Sparkles },
        { path: '/browse', label: 'Browse', icon: BookOpen },
        { path: '/my-recipes', label: 'My Recipes', icon: ChefHat },
        { path: '/favorites', label: 'Favorites', icon: Heart },
      ]
    : [
        { path: '/browse', label: 'Browse Recipes', icon: BookOpen },
      ];

  return (
    <nav className="bg-white border-b border-sand-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2" data-testid="navbar-logo">
            <div className="w-10 h-10 bg-sage-500 rounded-xl flex items-center justify-center">
              <ChefHat className="w-6 h-6 text-white" />
            </div>
            <span className="font-heading font-bold text-xl text-forest-900">RecipeAI</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                data-testid={`nav-${link.label.toLowerCase().replace(' ', '-')}`}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                  isActive(link.path)
                    ? 'bg-sage-50 text-sage-600'
                    : 'text-forest-600 hover:bg-sand-100 hover:text-forest-800'
                }`}
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth Buttons / User Menu */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-forest-700">
                  <div className="w-8 h-8 bg-sage-100 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-sage-600" />
                  </div>
                  <span className="font-medium">{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  data-testid="logout-button"
                  className="flex items-center gap-2 px-4 py-2 text-forest-600 hover:text-terracotta-500 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  data-testid="login-nav-button"
                  className="px-4 py-2 text-forest-700 font-medium hover:text-sage-600 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  data-testid="register-nav-button"
                  className="btn-primary"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-forest-600"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-button"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-sand-200 py-4">
          <div className="px-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                  isActive(link.path)
                    ? 'bg-sage-50 text-sage-600'
                    : 'text-forest-600 hover:bg-sand-100'
                }`}
              >
                <link.icon className="w-5 h-5" />
                {link.label}
              </Link>
            ))}
            {user ? (
              <button
                onClick={() => {
                  handleLogout();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-3 px-4 py-3 w-full text-left text-terracotta-500 font-medium"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            ) : (
              <div className="pt-4 border-t border-sand-200 space-y-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-3 text-center text-forest-700 font-medium"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-3 text-center btn-primary"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
