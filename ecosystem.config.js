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
      script: 'npm',
      args: 'start',
      exec_mode: 'cluster',
      instances: 1,
      env: {
        NODE_ENV: 'development',
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
        // The NEXT_PUBLIC_API_URL will be used during the build process
      },
    },
  ],
};