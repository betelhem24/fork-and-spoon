const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const { authMiddleware, maybeAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const router = express.Router();

// Get all recipes with filters
router.get('/', (req, res) => {
  const { category, search, userId } = req.query;
  let query = `
    SELECT r.*, u.username, u.avatar as user_avatar,
    (SELECT COUNT(*) FROM favorites WHERE recipe_id = r.id) as favorite_count
    FROM recipes r
    JOIN users u ON r.user_id = u.id
    WHERE 1=1
  `;
  const params = [];

  if (category) {
    query += ' AND r.category = ?';
    params.push(category);
  }

  if (search) {
    query += ' AND (r.title LIKE ? OR r.description LIKE ? OR r.tags LIKE ?)';
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  if (userId) {
    query += ' AND r.user_id = ?';
    params.push(userId);
  }

  query += ' ORDER BY r.created_at DESC';

  db.all(query, params, (err, recipes) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching recipes' });
    }
    res.json(recipes);
  });
});

// Get single recipe
router.get('/:id', maybeAuth, (req, res) => {
  const query = `
    SELECT r.*, u.username, u.avatar as user_avatar, u.bio as user_bio
    FROM recipes r
    JOIN users u ON r.user_id = u.id
    WHERE r.id = ?
  `;

  db.get(query, [req.params.id], (err, recipe) => {
    if (err || !recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    // Check if favorited by current user
    if (req.user) {
      db.get(
        'SELECT id FROM favorites WHERE user_id = ? AND recipe_id = ?',
        [req.user.id, recipe.id],
        (err, favorite) => {
          recipe.is_favorited = !!favorite;
          getComments();
        }
      );
    } else {
      recipe.is_favorited = false;
      getComments();
    }

    function getComments() {
      // Get comments
      db.all(
        `SELECT c.*, u.username, u.avatar 
         FROM comments c 
         JOIN users u ON c.user_id = u.id 
         WHERE c.recipe_id = ? 
         ORDER BY c.created_at DESC`,
        [req.params.id],
        (err, comments) => {
          recipe.comments = comments || [];
          res.json(recipe);
        }
      );
    }
  });
});

// Create recipe
router.post('/',
  authMiddleware,
  upload.single('image'),
  [
    body('title').trim().notEmpty(),
    body('ingredients').notEmpty(),
    body('instructions').notEmpty()
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title, description, ingredients, instructions, category, tags
    } = req.body;

    // Sanitize numeric fields: convert empty strings to null
    const prep_time = req.body.prep_time === '' ? null : req.body.prep_time;
    const cook_time = req.body.cook_time === '' ? null : req.body.cook_time;
    const servings = req.body.servings === '' ? null : req.body.servings;

    const image = req.file ? req.file.filename : null;

    db.run(
      `INSERT INTO recipes 
       (user_id, title, description, ingredients, instructions, prep_time, cook_time, servings, category, tags, image)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, title, description, ingredients, instructions, prep_time, cook_time, servings, category, tags, image],
      function (err) {
        if (err) {
          return res.status(500).json({ message: 'Error creating recipe' });
        }
        res.status(201).json({ id: this.lastID, message: 'Recipe created successfully' });
      }
    );
  }
);

// Update recipe
router.put('/:id', authMiddleware, upload.single('image'), (req, res) => {
  const { title, description, ingredients, instructions, category, tags } = req.body;

  // Sanitize numeric fields
  const prep_time = req.body.prep_time === '' ? null : req.body.prep_time;
  const cook_time = req.body.cook_time === '' ? null : req.body.cook_time;
  const servings = req.body.servings === '' ? null : req.body.servings;
  const image = req.file ? req.file.filename : null;

  // First check if user owns the recipe
  db.get('SELECT user_id FROM recipes WHERE id = ?', [req.params.id], (err, recipe) => {
    if (!recipe || recipe.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    let query = `UPDATE recipes SET title=?, description=?, ingredients=?, instructions=?, prep_time=?, cook_time=?, servings=?, category=?, tags=?`;
    let params = [title, description, ingredients, instructions, prep_time, cook_time, servings, category, tags];

    if (image) {
      query += ', image=?';
      params.push(image);
    }

    query += ' WHERE id=?';
    params.push(req.params.id);

    db.run(query, params, (err) => {
      if (err) {
        return res.status(500).json({ message: 'Error updating recipe' });
      }
      res.json({ message: 'Recipe updated successfully' });
    });
  });
});

// Delete recipe
router.delete('/:id', authMiddleware, (req, res) => {
  db.get('SELECT user_id FROM recipes WHERE id = ?', [req.params.id], (err, recipe) => {
    if (!recipe || recipe.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    db.run('DELETE FROM recipes WHERE id = ?', [req.params.id], (err) => {
      if (err) {
        return res.status(500).json({ message: 'Error deleting recipe' });
      }
      res.json({ message: 'Recipe deleted successfully' });
    });
  });
});

// Add comment
router.post('/:id/comments', authMiddleware, (req, res) => {
  const { content, rating } = req.body;

  db.run(
    'INSERT INTO comments (recipe_id, user_id, content, rating) VALUES (?, ?, ?, ?)',
    [req.params.id, req.user.id, content, rating],
    function (err) {
      if (err) {
        return res.status(500).json({ message: 'Error adding comment' });
      }

      // Update recipe rating
      if (rating) {
        db.get(
          'SELECT AVG(rating) as avg, COUNT(*) as count FROM comments WHERE recipe_id = ? AND rating IS NOT NULL',
          [req.params.id],
          (err, result) => {
            db.run(
              'UPDATE recipes SET rating_avg = ?, rating_count = ? WHERE id = ?',
              [result.avg, result.count, req.params.id]
            );
          }
        );
      }

      res.status(201).json({ id: this.lastID, message: 'Comment added' });
    }
  );
});

// Toggle favorite
router.post('/:id/favorite', authMiddleware, (req, res) => {
  db.get(
    'SELECT * FROM favorites WHERE user_id = ? AND recipe_id = ?',
    [req.user.id, req.params.id],
    (err, favorite) => {
      if (favorite) {
        // Remove favorite
        db.run('DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?',
          [req.user.id, req.params.id],
          () => res.json({ favorited: false })
        );
      } else {
        // Add favorite
        db.run('INSERT INTO favorites (user_id, recipe_id) VALUES (?, ?)',
          [req.user.id, req.params.id],
          () => res.json({ favorited: true })
        );
      }
    }
  );
});

// Get user's favorites
router.get('/favorites/user', authMiddleware, (req, res) => {
  const query = `
    SELECT r.*, u.username
    FROM recipes r
    JOIN favorites f ON r.id = f.recipe_id
    JOIN users u ON r.user_id = u.id
    WHERE f.user_id = ?
    ORDER BY f.created_at DESC
  `;

  db.all(query, [req.user.id], (err, recipes) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching favorites' });
    }
    res.json(recipes);
  });
});

module.exports = router;