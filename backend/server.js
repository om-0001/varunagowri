import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { seedDatabase } from './seed/seedData.js';

import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import shopRoutes from './routes/shopRoutes.js';
import photoRoutes from './routes/photoRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static uploaded images & shop assets
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/images', express.static(path.join(__dirname, '../frontend/public/images')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/shop-info', shopRoutes);
app.use('/api/photos', photoRoutes);

// API Root & Health check endpoints
app.get(['/', '/api'], (req, res) => {
  res.json({
    status: 'OK',
    message: 'Varuna Gowri Modachuru Paruppu Kadai API is running',
    shop: 'Varuna Gowri Modachuru Paruppu Kadai',
    owner: 'Prabhu K',
    location: 'Puliampatti, Erode, Tamil Nadu',
    endpoints: {
      health: '/api/health',
      products: '/api/products',
      categories: '/api/categories',
      shopInfo: '/api/shop-info'
    }
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    shop: 'Varuna Gowri Modachuru Paruppu Kadai',
    owner: 'Prabhu K',
    location: 'Puliampatti, Erode, Tamil Nadu'
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('API Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Serve Frontend in Production
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, '../frontend/dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(distPath, 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;

// Only start server when running directly (not on Vercel serverless)
const isVercel = process.env.VERCEL === '1' || process.env.VERCEL === 'true';
const isMainModule = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (!isVercel && isMainModule) {
  connectDB().then(async () => {
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌾 Varuna Gowri Modachuru Paruppu Kadai API live at http://localhost:${PORT}`);
    });
  });
}

export default app;

