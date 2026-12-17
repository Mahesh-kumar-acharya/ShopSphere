const fs = require('fs');
const path = require('path');

const REQUIRED = ['MONGO_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];

function loadEnv() {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

  // Accept legacy var name MONGO_URL as fallback
  if (!process.env.MONGO_URI && process.env.MONGO_URL) {
    process.env.MONGO_URI = process.env.MONGO_URL;
  }

  const missing = REQUIRED.filter((k) => !process.env[k]);
  if (missing.length) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
        'Copy server/.env.example to server/.env and fill in values.'
    );
  }
  return process.env;
}

module.exports = { loadEnv, env: process.env };
