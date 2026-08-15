const pool = require('./config/db');

const handleRoutes = async (req, res) => {
    const { method, url } = req;

    // 1. CREATE -> HTTP POST -> SQL INSERT (Parameterized to stop injection)
    if (method === 'POST' && url === '/api/users') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', async () => {
            try {
                const { name, email, age } = JSON.parse(body);
                
                // Secure Parameterized Query Structure
                const queryText = 'INSERT INTO users(name, email, age) VALUES($1, $2, $3) RETURNING *';
                const values = [name, email, age];
                
                const result = await pool.query(queryText, values);
                res.writeHead(201, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, data: result.rows[0] }));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: error.message }));
            }
        });
    }

    // 2. READ ALL -> HTTP GET -> SQL SELECT
    else if (method === 'GET' && url === '/api/users') {
        try {
            const queryText = 'SELECT * FROM users ORDER BY user_id ASC';
            const result = await pool.query(queryText);
            
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, data: result.rows }));
        } catch (error) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Database connection or query failure' }));
        }
    }

    // 3. UPDATE -> HTTP PUT -> SQL UPDATE
    else if (method === 'PUT' && url.startsWith('/api/users/')) {
        const parts = url.split('/');
        const id = parseInt(parts[parts.length - 1]);
        
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', async () => {
            try {
                const { name, age } = JSON.parse(body);
                
                const queryText = 'UPDATE users SET name = $1, age = $2 WHERE user_id = $3 RETURNING *';
                const values = [name, age, id];
                
                const result = await pool.query(queryText, values);
                if (result.rowCount === 0) {
                    res.writeHead(404, { 'Content-Type': 'application/json' });
                    return res.end(JSON.stringify({ error: 'User target not found' }));
                }
                
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, data: result.rows[0] }));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: error.message }));
            }
        });
    }

    // 4. DELETE -> HTTP DELETE -> SQL DELETE
    else if (method === 'DELETE' && url.startsWith('/api/users/')) {
        const parts = url.split('/');
        const id = parseInt(parts[parts.length - 1]);
        
        try {
            const queryText = 'DELETE FROM users WHERE user_id = $1 RETURNING *';
            const result = await pool.query(queryText, [id]);
            
            if (result.rowCount === 0) {
                res.writeHead(404, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: 'User target not found' }));
            }
            
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, message: `User record ${id} removed successfully.` }));
        } catch (error) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: error.message }));
        }
    }
    
    // Status Endpoint for monitoring
    else if (method === 'GET' && url === '/api/status') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: "Persistence layer operational", timestamp: new Date() }));
    }
    
    // Handle fallback routing
    else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Endpoint route mismatch' }));
    }
};

module.exports = handleRoutes;
