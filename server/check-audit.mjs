import 'dotenv/config';
import mongoose from 'mongoose';
import User from './src/models/User.js';

try {
  await mongoose.connect(process.env.MONGODB_URI);

  const user = await User.findOneAndUpdate(
    { email: 'sumit@test.com' },
    { $set: { role: 'admin' } },
    { new: true }
  ).select('name email role');

  if (!user) {
    console.log('User not found.');
  } else {
    console.log('Admin account updated:', user.toObject());
  }
} catch (error) {
  console.error('Error:', error.message);
} finally {
  await mongoose.disconnect();
}