const mongoose = require('mongoose');
const env = require('./env');
const { initFileStorage } = require('../services/fileStorageService');

const isSrvLookupError = (error) => {
  const message = (error?.message || '').toLowerCase();
  const code = (error?.code || '').toString().toLowerCase();

  return (
    message.includes('querysrv') ||
    message.includes('srv') ||
    code === 'enotfound' ||
    code === 'econnrefused'
  );
};

const connectWithUri = async (uri) => {
  const conn = await mongoose.connect(uri);
  initFileStorage();
  console.log(`MongoDB Connected: ${conn.connection.host}`);
  return conn;
};

const connectDB = async () => {
  if (!env.mongoUri) {
    console.error('Error: MONGO_URI is missing in environment variables.');
    return;
  }

  try {
    await connectWithUri(env.mongoUri);
  } catch (error) {
    const canUseFallback =
      Boolean(env.mongoUriFallback) &&
      env.mongoUri.startsWith('mongodb+srv://') &&
      isSrvLookupError(error);

    if (!canUseFallback) {
      console.error(`MongoDB Connection Error: ${error.message}`);
      return;
    }

    console.warn(
      'MongoDB SRV lookup failed. Retrying with MONGO_URI_FALLBACK (standard mongodb:// URI)...'
    );

    try {
      await connectWithUri(env.mongoUriFallback);
    } catch (fallbackError) {
      console.error(`MongoDB Fallback Connection Error: ${fallbackError.message}`);
    }

    // Do not exit process on MongoDB connection failure if in restricted env
    // process.exit(1);
  }
};

module.exports = connectDB;
