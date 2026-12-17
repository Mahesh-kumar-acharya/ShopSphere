const mongoose = require('mongoose');
const { loadEnv } = require('./env');

async function connectDB() {
  loadEnv();
  mongoose.set('strictQuery', true);
  await mongoose.connect(process.env.MONGO_URI, {
    autoIndex: true,
  });
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}

module.exports = connectDB;
