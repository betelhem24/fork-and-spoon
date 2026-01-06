import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { recipeAPI } from '../services/api';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function CommentSection({ recipeId, comments, onCommentAdded }) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      await recipeAPI.addComment(recipeId, { content, rating: rating || null });
      setContent('');
      setRating(0);
      onCommentAdded();
    } catch (error) {
      alert('Failed to add comment');
    }
  };

  return (
    <div className="comment-section">
      <h2>Reviews & Comments ({comments.length})</h2>

      {user && (
        <form onSubmit={handleSubmit} className="comment-form">
          <div className="rating-input">
            <label>Your Rating:</label>
            <div className="stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={`star ${star <= (hoveredRating || rating) ? 'filled' : ''}`}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                >
                  ★
                </span>
              ))}
            </div>
          </div>
          <textarea
            placeholder="Share your thoughts about this recipe..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows="4"
            required
          />
          <button type="submit" className="btn-primary">Post Comment</button>
        </form>
      )}

      <div className="comments-list">
        {comments.map((comment) => (
          <div key={comment.id} className="comment-card">
            <div className="comment-header">
              <div className="comment-author">
                {comment.avatar && (
                  <img
                    src={`${API_BASE_URL}/uploads/${comment.avatar}`}
                    alt={comment.username}
                    className="comment-avatar"
                  />
                )}
                <span className="comment-username">{comment.username}</span>
              </div>
              {comment.rating && (
                <div className="comment-rating">
                  {'★'.repeat(comment.rating)}{'☆'.repeat(5 - comment.rating)}
                </div>
              )}
            </div>
            <p className="comment-content">{comment.content}</p>
            <span className="comment-date">
              {new Date(comment.created_at).toLocaleDateString()}
            </span>
          </div>
        ))}
        {comments.length === 0 && (
          <p className="no-comments">No comments yet. Be the first to review!</p>
        )}
      </div>
    </div>
  );
}

export default CommentSection;
