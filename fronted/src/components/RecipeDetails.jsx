import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { recipeAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CommentSection from './CommentSection';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function RecipeDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);

  useEffect(() => {
    fetchRecipe();
  }, [id]);

  const fetchRecipe = async () => {
    try {
      const response = await recipeAPI.getOne(id);
      setRecipe(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching recipe:', error);
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this recipe?')) {
      try {
        await recipeAPI.delete(id);
        navigate('/recipes');
      } catch (error) {
        alert('Failed to delete recipe');
      }
    }
  };

  const handleFavorite = async () => {
    try {
      const response = await recipeAPI.toggleFavorite(id);
      setIsFavorited(response.data.favorited);
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  if (loading) return <div className="loading">Loading recipe...</div>;
  if (!recipe) return <div className="error">Recipe not found</div>;

  const imageUrl = recipe.image
    ? `${API_BASE_URL}/uploads/${recipe.image}`
    : 'https://via.placeholder.com/800x400?text=No+Image';

  const ingredients = recipe.ingredients.split('\n').filter(i => i.trim());
  const isOwner = user && user.id === recipe.user_id;

  return (
    <div className="recipe-detail-page">
      <div
        className="recipe-header-image"
        style={{ backgroundImage: `url(${imageUrl})` }}
      >
        <div className="recipe-header-overlay">
          <div className="recipe-header-content">
            <h1>{recipe.title}</h1>
            <div className="recipe-author-info">
              <Link to={`/profile/${recipe.user_id}`} className="author-link">
                {recipe.user_avatar && (
                  <img
                    src={`${API_BASE_URL}/uploads/${recipe.user_avatar}`}
                    alt={recipe.username}
                    className="author-avatar-small"
                  />
                )}
                <span>By {recipe.username}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="recipe-detail-container">
        {/* rest unchanged */}
        <CommentSection
          recipeId={id}
          comments={recipe.comments || []}
          onCommentAdded={fetchRecipe}
        />
      </div>
    </div>
  );
}

export default RecipeDetail;
