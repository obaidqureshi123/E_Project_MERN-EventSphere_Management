const mongoose = require('mongoose');
const config = require('./env');
const logger = require('./logger');

const connectDB = async (uri = config.mongoUri) => {
  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(uri);
    logger.info(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    logger.error('MongoDB connection failed', { error: err.message });
    throw err;
  }
};

module.exports = connectDB;
