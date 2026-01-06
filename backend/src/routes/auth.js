const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const router = express.Router();

// Register new user
router.post('/register',
    [
        body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
        body('email').isEmail().withMessage('Invalid email address'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    ],
    async (req, res) => {
        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { username, email, password } = req.body;

        try {
            // Check if user already exists
            db.get('SELECT * FROM users WHERE email = ? OR username = ?', [email, username], async (err, existingUser) => {
                if (existingUser) {
                    return res.status(400).json({ message: 'User already exists with that email or username' });
                }

                // Hash password
                const hashedPassword = await bcrypt.hash(password, 10);

                // Insert new user
                db.run(
                    'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
                    [username, email, hashedPassword],
                    function (err) {
                        if (err) {
                            return res.status(500).json({ message: 'Error creating user' });
                        }

                        // Create JWT token
                        const token = jwt.sign(
                            { id: this.lastID, username, email },
                            process.env.JWT_SECRET,
                            { expiresIn: '7d' }
                        );

                        res.status(201).json({
                            token,
                            user: { id: this.lastID, username, email }
                        });
                    }
                );
            });
        } catch (error) {
            res.status(500).json({ message: 'Server error' });
        }
    }
);

// Login user
router.post('/login',
    [
        body('email').isEmail().withMessage('Invalid email'),
        body('password').notEmpty().withMessage('Password is required')
    ],
    async (req, res) => {
        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { email, password } = req.body;

        try {
            // Find user by email
            db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
                if (!user) {
                    return res.status(401).json({ message: 'Invalid email or password' });
                }

                // Check password
                const isMatch = await bcrypt.compare(password, user.password);
                if (!isMatch) {
                    return res.status(401).json({ message: 'Invalid email or password' });
                }

                // Create JWT token
                const token = jwt.sign(
                    { id: user.id, username: user.username, email: user.email },
                    process.env.JWT_SECRET,
                    { expiresIn: '7d' }
                );

                res.json({
                    token,
                    user: { id: user.id, username: user.username, email: user.email }
                });
            });
        } catch (error) {
            res.status(500).json({ message: 'Server error' });
        }
    }
);

module.exports = router;
