import mongoose from 'mongoose';

// Disable indefinite command buffering so unhandled queries fail fast and fall back
mongoose.set('bufferCommands', false);

export let isMongoDBConnected = false;

export const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/finconfidence';
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2000,
      connectTimeoutMS: 2000,
    });
    isMongoDBConnected = true;
    console.log(`[MongoDB] Connected successfully to: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    isMongoDBConnected = false;
    console.log(`[MongoDB] Local MongoDB offline (${error.message}).`);
    console.log('[MongoDB] Running seamlessly with Embedded In-Memory Data Store (Zero-Setup Mode).');
    return null;
  }
};
