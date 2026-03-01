const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env');
console.log('Checking .env at:', envPath);

if (fs.existsSync(envPath)) {
    console.log('.env file found.');
    const result = dotenv.config();
    if (result.error) {
        console.error('Error parsing .env:', result.error);
    } else {
        console.log('Parsed DATABASE_URL:', process.env.DATABASE_URL);
    }
} else {
    console.error('.env file NOT found.');
}
