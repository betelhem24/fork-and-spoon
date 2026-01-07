import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { recipeAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CommentSection from './CommentSection';
import './RecipeDetail.css';

function RecipeDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [recipe, setRecipe] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isFavorited, setIsFavorited] = useState(false);

    // Fetch recipe data when component loads
    useEffect(() => {
        fetchRecipe();
    }, [id]);

    const fetchRecipe = async () => {
        try {
            const response = await recipeAPI.getOne(id);
            setRecipe(response.data);
            setIsFavorited(response.data.is_favorited);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching recipe:', error);
            setLoading(false);
        }
    };

    // Delete recipe (only owner can do this)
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

    // Toggle favorite status
    const handleFavorite = async () => {
        if (!user) {
            navigate('/login');
            return;
        }
        try {
            const response = await recipeAPI.toggleFavorite(id);
            setIsFavorited(response.data.favorited);
        } catch (error) {
            console.error('Error toggling favorite:', error);
        }
    };

    // Share recipe link
    const handleShare = () => {
        const shareData = {
            title: recipe.title,
            text: `Check out this recipe: ${recipe.title}`,
            url: window.location.href,
        };

        if (navigator.share) {
            navigator.share(shareData).catch(console.error);
        } else {
            navigator.clipboard.writeText(window.location.href);
            alert('Recipe link copied to clipboard!');
        }
    };

    if (loading) return <div className="loading">Loading recipe...</div>;
    if (!recipe) return <div className="error">Recipe not found</div>;

    // Prepare recipe data
    const imageUrl = recipe.image
        ? `http://localhost:5000/uploads/${recipe.image}`
        : 'https://via.placeholder.com/800x400?text=No+Image';

    const ingredients = recipe.ingredients.split('\n').filter(i => i.trim());
    const instructions = recipe.instructions.split('\n').filter(i => i.trim());
    const isOwner = user && user.id === recipe.user_id;

    return (
        <div className="recipe-detail-page">
            {/* Recipe Header with Image */}
            <div className="recipe-header" style={{ backgroundImage: `url(${imageUrl})` }}>
                <div className="recipe-header-overlay">
                    <div className="container">
                        <h1>{recipe.title}</h1>
                        <div className="recipe-author">
                            <span>by {recipe.username}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recipe Content */}
            <div className="recipe-detail-container container">
                <div className="recipe-actions">
                    <button
                        onClick={handleFavorite}
                        className={`btn-favorite ${isFavorited ? 'favorited' : ''}`}
                    >
                        {isFavorited ? '❤️ Favorited' : '🤍 Add to Favorites'}
                    </button>

                    <button
                        onClick={handleShare}
                        className="btn-share"
                    >
                        🔗 Share Recipe
                    </button>

                    {isOwner && (
                        <div className="owner-actions">
                            <button onClick={handleDelete} className="btn-danger">
                                Delete Recipe
                            </button>
                        </div>
                    )}
                </div>

                {recipe.description && (
                    <div className="recipe-description">
                        <p>{recipe.description}</p>
                    </div>
                )}

                {/* Recipe Meta Info */}
                <div className="recipe-meta-info">
                    {recipe.prep_time && (
                        <div className="meta-item">
                            <span className="meta-label">Prep Time:</span>
                            <span className="meta-value">{recipe.prep_time} min</span>
                        </div>
                    )}
                    {recipe.cook_time && (
                        <div className="meta-item">
                            <span className="meta-label">Cook Time:</span>
                            <span className="meta-value">{recipe.cook_time} min</span>
                        </div>
                    )}
                    {recipe.servings && (
                        <div className="meta-item">
                            <span className="meta-label">Servings:</span>
                            <span className="meta-value">{recipe.servings}</span>
                        </div>
                    )}
                    {recipe.category && (
                        <div className="meta-item">
                            <span className="meta-label">Category:</span>
                            <span className="meta-value">{recipe.category}</span>
                        </div>
                    )}
                </div>

                <div className="recipe-content-grid">
                    {/* Ingredients Section */}
                    <div className="ingredients-section">
                        <h2>Ingredients</h2>
                        <ul className="ingredients-list">
                            {ingredients.map((ingredient, index) => (
                                <li key={index}>{ingredient}</li>
                            ))}
                        </ul>
                    </div>

                    {/* Instructions Section */}
                    <div className="instructions-section">
                        <h2>Instructions</h2>
                        <ol className="instructions-list">
                            {instructions.map((instruction, index) => (
                                <li key={index}>{instruction}</li>
                            ))}
                        </ol>
                    </div>
                </div>

                {/* Comments Section */}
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
