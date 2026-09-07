// Vercel Serverless Function Entry Point
// Environment variables are set via Vercel Dashboard (not .env file)

import { connectDB } from '../backend/config/db.js';
import app from '../backend/server.js';

// Cache the DB connection promise across warm invocations
let dbReady = null;

const handler = async (req, res) => {
  if (!dbReady) {
    dbReady = connectDB();
  }
  await dbReady;
  return app(req, res);
};

export default handler;
