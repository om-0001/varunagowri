import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load .env from backend directory (for local testing)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../backend/.env') });

// Import DB connection and app
import { connectDB } from '../backend/config/db.js';
import app from '../backend/server.js';

// Cache the DB connection promise for warm starts
let dbReady = null;

// Wrap the app to ensure DB is connected before handling requests
const handler = async (req, res) => {
  if (!dbReady) {
    dbReady = connectDB();
  }
  await dbReady;
  return app(req, res);
};

export default handler;
