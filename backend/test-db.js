const { Client } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

console.log('Testing connection to:', process.env.DATABASE_URL);

// Extract connection details manually to be safe or use simple string
const connectionString = process.env.DATABASE_URL;

const client = new Client({
    connectionString: connectionString,
});

async function testConnection() {
    try {
        await client.connect();
        console.log('✅ Connection successful!');
        const res = await client.query('SELECT NOW() as now');
        console.log('Database Time:', res.rows[0].now);
        await client.end();
        process.exit(0);
    } catch (err) {
        console.error('❌ Connection failed:', err.message);
        if (err.message.includes('password')) {
            console.error('👉 Hint: Check if the password is correct.');
        }
        if (err.message.includes('does not exist')) {
            console.error('👉 Hint: Check if the database "eduwala" exists.');
        }
        await client.end();
        process.exit(1);
    }
}

testConnection();
