module.exports = {
  apps: [
    {
      name: 'eduwala-backend',
      cwd: '/var/www/eduwala/backend',
      script: 'dist/main.js',
      exec_mode: 'cluster',
      instances: 'max',
      max_memory_restart: '512M',
      error_file: '/var/log/eduwala/backend-error.log',
      out_file: '/var/log/eduwala/backend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      env: {
        NODE_ENV: 'development',
        PORT: 4000,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      // Health check
      listen_timeout: 3000,
      kill_timeout: 5000,
    },
    {
      name: 'eduwala-frontend',
      cwd: '/var/www/eduwala/frontend',
      script: 'node_modules/.bin/next',
      args: 'start -p 3000',
      exec_mode: 'fork',
      instances: 1,
      max_memory_restart: '512M',
      error_file: '/var/log/eduwala/frontend-error.log',
      out_file: '/var/log/eduwala/frontend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      env: {
        NODE_ENV: 'development',
        PORT: 3000,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      listen_timeout: 3000,
      kill_timeout: 5000,
    },
  ],
  deploy: {
    production: {
      user: 'deploy',
      host: 'eduwala.in',
      key: '~/.ssh/id_rsa',
      ref: 'origin/main',
      repo: 'https://github.com/AkhilllYadav02/EduWala.git',
      path: '/var/www/eduwala',
      'post-deploy': 'npm install && npm run build && pm2 startOrRestart ecosystem.config.js --env production',
    },
  },
};