import React from 'react';
import { Link } from 'react-router-dom';
import './RecipeCard.css';

function RecipeCard({ recipe }) {
    // Get the image URL (handle both local uploads and placeholder)
    const imageUrl = recipe.image
        ? `http://localhost:5000/uploads/${recipe.image}`
        : 'https://via.placeholder.com/400x300?text=No+Image';

    // Display rating stars
    const renderStars = (rating) => {
        const stars = [];
        const avgRating = rating || 0;
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <span key={i} className={i <= avgRating ? 'star filled' : 'star'}>
                    ★
                </span>
            );
        }
        return stars;
    };

    return (
        <Link to={`/recipe/${recipe.id}`} className="recipe-card">
            <div className="recipe-image">
                <img src={imageUrl} alt={recipe.title} />
                {recipe.category && (
                    <span className="recipe-category">{recipe.category}</span>
                )}
            </div>

            <div className="recipe-info">
                <h3>{recipe.title}</h3>

                {recipe.description && (
                    <p className="recipe-description">
                        {recipe.description.length > 100
                            ? recipe.description.substring(0, 100) + '...'
                            : recipe.description}
                    </p>
                )}

                <div className="recipe-meta">
                    <div className="recipe-rating">
                        {renderStars(Math.round(recipe.rating_avg))}
                        {recipe.rating_count > 0 && (
                            <span className="rating-count">({recipe.rating_count})</span>
                        )}
                    </div>

                    <div className="recipe-author">
                        <span>by {recipe.username}</span>
                    </div>
                </div>

                {(recipe.prep_time || recipe.cook_time) && (
                    <div className="recipe-time">
                        {recipe.prep_time && <span>🕐 Prep: {recipe.prep_time} min</span>}
                        {recipe.cook_time && <span>🍳 Cook: {recipe.cook_time} min</span>}
                    </div>
                )}
            </div>
        </Link>
    );
}

export default RecipeCard;
