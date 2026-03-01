const { exec } = require('child_process');
const dotenv = require('dotenv');
const path = require('path');

// Explicitly load .env
const envConfig = dotenv.config({ path: path.join(__dirname, '.env') });

if (envConfig.error) {
    console.error('Error loading .env:', envConfig.error);
    process.exit(1);
}

console.log('Loaded Environment Variables.');
console.log('Database URL:', process.env.DATABASE_URL);

if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is missing in .env');
    process.exit(1);
}

// Run Prisma Migrate
console.log('Starting Prisma Migrate...');
const command = 'npx prisma migrate dev --name add_counselling_models';

const child = exec(command, {
    env: { ...process.env }, // Pass loaded env vars to child process
    cwd: __dirname
});

child.stdout.on('data', (data) => console.log(data.toString()));
child.stderr.on('data', (data) => console.error(data.toString()));

child.on('exit', (code) => {
    console.log(`Migration process exited with code ${code}`);
    process.exit(code);
});
