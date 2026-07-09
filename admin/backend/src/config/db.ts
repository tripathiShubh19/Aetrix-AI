import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not defined. Please add it to admin/backend/.env');
}

let isConnected = false;

export async function connectDB(): Promise<void> {
  if (isConnected) return;

  try {
    const conn = await mongoose.connect(MONGODB_URI, { dbName: 'aetrix' });
    isConnected = true;
    console.log(`✅ Admin DB connected: ${conn.connection.host}`);

    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('Admin DB connection closed.');
      process.exit(0);
    });
  } catch (error) {
    console.error('❌ Admin DB connection error:', error);
    process.exit(1);
  }
}

export default mongoose;
