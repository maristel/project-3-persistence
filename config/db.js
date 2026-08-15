const { Pool } = require('pg');

// Initialize the database connection bridge configuration
const pool = new Pool({
    host: 'localhost',
    user: 'postgres',
    password: 'Admin1234', // Replace with your actual local database password
    database: 'decodelabs_db',      // Replace with your local database name
    port: 5432,
    max: 20,                          // Maximum concurrent connections in the pool
    idleTimeoutMillis: 30000          // Close idle clients after 30 seconds
});

module.exports = pool;
