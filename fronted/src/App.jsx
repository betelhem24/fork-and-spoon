import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { recipeAPI } from './services/api';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Signup from './components/Signup';
import RecipeForm from './components/RecipeForm';
import RecipeDetail from './components/RecipeDetail';
import RecipeCard from './components/RecipeCard';
import SearchBar from './components/SearchBar';
import Profile from './components/Profile';
import './App.css';

// Protected Route Component
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="loading">Loading...</div>;
  return user ? children : <Navigate to="/login" />;
}

// Home Page
function Home() {
  return (
    <div className="home-page">
      <div className="hero-section">
        <div className="hero-content">
          <h1>Welcome to Fork & Spoon</h1>
          <p>Discover, share, and save your favorite recipes</p>
          <div className="hero-buttons">
            <Link to="/recipes" className="btn-primary">Explore Recipes</Link>
            <Link to="/signup" className="btn-secondary">Join Community</Link>
          </div>
        </div>
      </div>

      <div className="features-section">
        <div className="container">
          <h2>Why Fork & Spoon?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <span className="feature-icon">📖</span>
              <h3>Share Recipes</h3>
              <p>Upload and share your family recipes with the world</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">⭐</span>
              <h3>Rate & Review</h3>
              <p>Help others find the best recipes with ratings and reviews</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">❤️</span>
              <h3>Save Favorites</h3>
              <p>Bookmark recipes you love for quick access</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">🔍</span>
              <h3>Easy Search</h3>
              <p>Find recipes by category, ingredients, or keywords</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Recipes List Page
function RecipesList() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', category: '' });

  useEffect(() => {
    fetchRecipes();
  }, [filters]);

  const fetchRecipes = async () => {
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.category) params.category = filters.category;

      const response = await recipeAPI.getAll(params);
      setRecipes(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching recipes:', error);
      setLoading(false);
    }
  };

  const handleSearch = (search) => {
    setFilters({ ...filters, search });
  };

  const handleCategoryChange = (category) => {
    setFilters({ ...filters, category });
  };

  if (loading) return <div className="loading">Loading recipes...</div>;

  return (
    <div className="recipes-page">
      <div className="container">
        <h1>All Recipes</h1>
        <SearchBar onSearch={handleSearch} onCategoryChange={handleCategoryChange} />

        <div className="recipes-grid">
          {recipes.map(recipe => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>

        {recipes.length === 0 && (
          <div className="no-results">
            <p>No recipes found. Try adjusting your filters!</p>
          </div>
        )}
      </div>
    </div>
  );
}

// My Recipes Page
function MyRecipes() {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyRecipes();
  }, []);

  const fetchMyRecipes = async () => {
    try {
      const response = await recipeAPI.getAll({ userId: user.id });
      setRecipes(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching recipes:', error);
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading your recipes...</div>;

  return (
    <div className="recipes-page">
      <div className="container">
        <h1>My Recipes</h1>

        <div className="recipes-grid">
          {recipes.map(recipe => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>

        {recipes.length === 0 && (
          <div className="no-results">
            <p>You haven't shared any recipes yet.</p>
            <Link to="/add-recipe" className="btn-primary">Share Your First Recipe</Link>
          </div>
        )}
      </div>
    </div>
  );
}

// Favorites Page
function Favorites() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const response = await recipeAPI.getFavorites();
      setRecipes(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching favorites:', error);
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading favorites...</div>;

  return (
    <div className="recipes-page">
      <div className="container">
        <h1>My Favorites</h1>

        <div className="recipes-grid">
          {recipes.map(recipe => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>

        {recipes.length === 0 && (
          <div className="no-results">
            <p>You haven't favorited any recipes yet.</p>
            <Link to="/recipes" className="btn-primary">Explore Recipes</Link>
          </div>
        )}
      </div>
    </div>
  );
}

// Main App Component
function AppContent() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/recipes" element={<RecipesList />} />
          <Route path="/recipe/:id" element={<RecipeDetail />} />
          <Route path="/add-recipe" element={<ProtectedRoute><RecipeForm /></ProtectedRoute>} />
          <Route path="/my-recipes" element={<ProtectedRoute><MyRecipes /></ProtectedRoute>} />
          <Route path="/favorites" element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
          <Route path="/profile/:id" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        </Routes>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;