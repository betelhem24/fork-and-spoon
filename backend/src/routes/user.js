const express = require('express');
const db = require('../config/database');
const { authMiddleware } = require('../middleware/auth');
const upload = require('../middleware/upload');
const router = express.Router();

// Get user profile
router.get('/:id', (req, res) => {
  db.get(
    'SELECT id, username, email, bio, avatar, created_at FROM users WHERE id = ?',
    [req.params.id],
    (err, user) => {
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Get user's recipe count
      db.get(
        'SELECT COUNT(*) as count FROM recipes WHERE user_id = ?',
        [req.params.id],
        (err, result) => {
          user.recipeCount = result.count;
          res.json(user);
        }
      );
    }
  );
});

// Update profile
router.put('/profile', authMiddleware, upload.single('avatar'), (req, res) => {
  const { bio } = req.body;
  const avatar = req.file ? req.file.filename : null;

  let query = 'UPDATE users SET bio = ?';
  let params = [bio];

  if (avatar) {
    query += ', avatar = ?';
    params.push(avatar);
  }

  query += ' WHERE id = ?';
  params.push(req.user.id);

  db.run(query, params, (err) => {
    if (err) {
      return res.status(500).json({ message: 'Error updating profile' });
    }
    res.json({ message: 'Profile updated successfully' });
  });
});

module.exports = router;