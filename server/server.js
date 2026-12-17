const { loadEnv, env } = require('./config/env');
const { connectDB } = require('./config/db');

loadEnv();

const PORT = env.PORT || 5000;

connectDB()
  .then(() => {
    const app = require('./app');
    app.listen(PORT, () => console.log(`ShopSphere API running on port ${PORT} (${env.NODE_ENV || 'development'})`));
  })
  .catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
