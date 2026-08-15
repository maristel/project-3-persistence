const http = require('http');
const handleRoutes = require('./routes');

const PORT = process.env.PORT || 3000;

// Create the core API HTTP Server instance
const server = http.createServer((req, res) => {
    // Forward the request and response directly to our async database route handler
    handleRoutes(req, res).catch(err => {
        console.error('Unhandled Route Execution Error:', err);
        if (!res.headersSent) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Internal Server Error Encountered' }));
        }
    });
});

// Initialize server listener on designated port
server.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 DECODELABS API SERVER RUNNING ON PORT: ${PORT}`);
    console.log(`💾 MODULE 3: PERSISTENCE LAYER MODE IS ACTIVE`);
    console.log(`====================================================`);
});
