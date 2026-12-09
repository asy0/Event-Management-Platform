const express = require('express');
const bcrypt = require('bcrypt');
const pool = require('../db');

const router = express.Router();

// Organizer login
router.post('/login', async (req, res) => {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' ||
        typeof password !== 'string' ||
        !email.trim() || !password) {
        return res.status(400).json({
            error: 'Email and password are required'
        });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM organizers WHERE email = $1',
            [email.trim().toLowerCase()]
        );

        const organizer = result.rows[0];

        if (!organizer ||
            !(await bcrypt.compare(password, organizer.password_hash))) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    error: 'Session creation failed'
                });
            }

            req.session.organizerId = organizer.id;

            res.json({
                message: 'Login successful',
                organizer: {
                    id: organizer.id,
                    name: organizer.name,
                    email: organizer.email
                }
            });
        });
    } catch (error) {
        console.error('Login error:', error);

        res.status(500).json({
            error: 'Internal server error'
        });
    }
});

// Check current login session
router.get('/session', (req, res) => {
    if (!req.session.organizerId) {
        return res.status(401).json({
            error: 'Not authenticated'
        });
    }

    res.json({
        authenticated: true,
        organizerId: req.session.organizerId
    });
});

// Organizer logout
router.post('/logout', (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                error: 'Logout failed'
            });
        }

        res.clearCookie('connect.sid');

        res.json({
            message: 'Logout successful'
        });
    });
});

module.exports = router;