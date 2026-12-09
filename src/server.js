const express = require('express');
const session = require('express-session');
const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware for JSON requests
app.use(express.json());

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Authentication routes
app.use('/api/v1/auth', authRoutes);

// Event routes
app.use('/api/v1/events', eventRoutes);

// Welcome route
app.get('/', (req, res) => {
    res.send('Welcome to CatchUp!');
});

// Health check endpoint
app.get('/api/v1/health', (req, res) => {
    res.json({
        status: 'ok',
        application: 'CatchUp'
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`CatchUp server is running on http://localhost:${PORT}`);
});