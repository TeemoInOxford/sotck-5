module.exports = {
  apps: [
    {
      name: 'stock-api',
      cwd: '/www/wwwroot/stock',
      script: 'api.py',
      interpreter: 'python3',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
      },
    },
    {
      name: 'stock-frontend',
      cwd: '/www/wwwroot/stock/frontend',
      script: 'npm',
      args: 'start -- -p 3000',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        BACKEND_URL: 'http://127.0.0.1:5000',
      },
    },
  ],
};
