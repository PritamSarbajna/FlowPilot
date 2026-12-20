
import mongoose from 'mongoose';
// import { setServers } from 'node:dns';

// setServers(['1.1.1.1', '8.8.8.8']);

export const connectDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};
