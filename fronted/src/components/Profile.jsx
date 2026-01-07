import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { recipeAPI } from '../services/api';
import RecipeCard from './RecipeCard';

function Profile() {
    const { id } = useParams();
    const { user: currentUser } = useAuth();
    const [profileUser, setProfileUser] = useState(null);
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProfileData = async () => {
            try {
                setLoading(true);
                // In a real app, we might fetch user details by ID. 
                // For now, if it's the current user, we use their data.
                if (currentUser && currentUser.id === parseInt(id)) {
                    setProfileUser(currentUser);
                    const response = await recipeAPI.getAll({ userId: id });
                    setRecipes(response.data);
                } else {
                    // If viewing someone else's profile (placeholder logic)
                    setProfileUser({ username: 'Food Enthusiast', email: 'cook@example.com' });
                    const response = await recipeAPI.getAll({ userId: id });
                    setRecipes(response.data);
                }
            } catch (err) {
                console.error('Error fetching profile data:', err);
                setError('Failed to load profile');
            } finally {
                setLoading(false);
            }
        };

        fetchProfileData();
    }, [id, currentUser]);

    if (loading) return <div className="loading">Loading profile...</div>;
    if (error) return <div className="error-message">{error}</div>;

    return (
        <div className="profile-page">
            <div className="hero-section">
                <div className="container">
                    <div className="profile-header">
                        <div className="profile-avatar">
                            {profileUser?.username?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div className="profile-info">
                            <h1>{profileUser?.username}</h1>
                            <p className="profile-email">{profileUser?.email}</p>
                            <div className="profile-stats">
                                <div className="stat-item">
                                    <strong>{recipes.length}</strong>
                                    <span>Recipes</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container">
                <div className="profile-content">
                    <h2>{profileUser?.id === currentUser?.id ? 'My Recipes' : `${profileUser?.username}'s Recipes`}</h2>

                    <div className="recipes-grid">
                        {recipes.map(recipe => (
                            <RecipeCard key={recipe.id} recipe={recipe} />
                        ))}
                    </div>

                    {recipes.length === 0 && (
                        <div className="no-results">
                            <p>No recipes shared yet.</p>
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
        .profile-header {
          display: flex;
          align-items: center;
          gap: 2rem;
          text-align: left;
          color: white;
        }
        .profile-avatar {
          width: 120px;
          height: 120px;
          background: white;
          color: var(--primary);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 3rem;
          font-weight: bold;
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        }
        .profile-info h1 {
          margin: 0;
          font-size: 2.5rem;
        }
        .profile-email {
          opacity: 0.9;
          font-size: 1.1rem;
          margin-bottom: 1rem;
        }
        .profile-stats {
          display: flex;
          gap: 2rem;
        }
        .stat-item {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .stat-item strong {
          font-size: 1.5rem;
        }
        .stat-item span {
          font-size: 0.9rem;
          opacity: 0.8;
        }
        .profile-content {
          padding: 3rem 0;
        }
        .profile-content h2 {
          margin-bottom: 2rem;
          color: var(--dark);
          position: relative;
          display: inline-block;
        }
        .profile-content h2::after {
          content: '';
          position: absolute;
          bottom: -8px;
          left: 0;
          width: 50px;
          height: 4px;
          background: var(--primary);
          border-radius: 2px;
        }
      `}</style>
        </div>
    );
}

export default Profile;
