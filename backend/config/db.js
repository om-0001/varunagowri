import mongoose from 'mongoose';
import dns from 'dns';

// Fix for Windows/ISP DNS servers failing on querySrv for mongodb+srv://
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  // Ignore if custom dns servers cannot be set
}

let isConnectedToMongo = false;

export const connectDB = async () => {
  if (process.env.USE_MEMORY_DB === 'true') {
    console.log('⚡ Using JSON database fallback (configured via USE_MEMORY_DB)');
    isConnectedToMongo = false;
    return false;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/varuna_gowri_db', {
      serverSelectionTimeoutMS: 10000
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    isConnectedToMongo = true;
    return true;
  } catch (error) {
    console.warn(`⚠️ MongoDB connection failed (${error.message}). Falling back to local JSON database mode.`);
    isConnectedToMongo = false;
    return false;
  }
};

export const getIsMongoConnected = () => isConnectedToMongo;
