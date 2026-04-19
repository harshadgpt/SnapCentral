const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function setup() {
    try {
        console.log("Connecting to Neon PostgreSQL...");
        const client = await pool.connect();
        console.log("Connected.");

        const schemaPath = path.join(__dirname, 'database', 'postgres_schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');

        console.log("Executing schema...");
        await client.query(schema);
        console.log("Schema executed successfully!");

        client.release();
        await pool.end();
        process.exit(0);
    } catch (err) {
        console.error("Setup failed:", err);
        process.exit(1);
    }
}

setup();
