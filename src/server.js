const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware for JSON requests
app.use(express.json());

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