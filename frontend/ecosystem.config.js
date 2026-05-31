module.exports = {
  apps: [{
    name: 'eduwala-frontend',
    cwd: '/var/www/Eduwala2/frontend',
    script: 'npm',
    args: 'start',
    env: {
      NODE_ENV: 'production'
    }
  }]
};