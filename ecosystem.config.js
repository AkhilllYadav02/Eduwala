module.exports = {
  apps: [
    {
      name: 'eduwala-backend',
      cwd: '/var/www/eduwala/backend',
      script: 'dist/main.js',
      exec_mode: 'cluster',
      instances: 1,
      env: {
        NODE_ENV: 'development',
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001,
        // You will need to set DATABASE_URL and JWT_SECRET on your VPS
        // e.g., using 'pm2 set' or by adding them here and securing this file
      },
    },
    {
      name: 'eduwala-frontend',
      cwd: '/var/www/eduwala/frontend',
      script: 'npx',
      args: 'serve -s build -l 3000',
      exec_mode: 'fork',
      instances: 1,
      env: {
        NODE_ENV: 'development',
      },
      env_production: {
        NODE_ENV: 'production',
      },
    },
  ],
};