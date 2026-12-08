module.exports = {
  apps: [
    {
      name: 'swasthya-setu-api',
      cwd: './server',
      script: 'server.js',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      env_production: {
        NODE_ENV: 'production',
        PORT: 2001,
      },
    },
  ],
};
