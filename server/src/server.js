import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import { initFirebaseAdmin } from './config/firebaseAdmin.js';
import authRoutes from './routes/auth.js';
import quizRoutes from './routes/quiz.js';
import portfolioRoutes from './routes/portfolio.js';
import goalsRoutes from './routes/goals.js';
import spendRoutes from './routes/spend.js';
import insightsRoutes from './routes/insights.js';
import brokerRoutes from './routes/broker.js';
import marketRoutes from './routes/market.js';
import { router as bankAccountsRoutes } from './routes/bankAccounts.js';
import { notFoundHandler, globalErrorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 10000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// Initialize Services
connectDB();
initFirebaseAdmin();

// Middleware
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:4173',
  'https://fin-confidence-code-fury-fy6u.vercel.app',
  ...(process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',').map((s) => s.trim()) : []),
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, postman) or matching allowed origins
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.startsWith('http://localhost:') ||
        origin.endsWith('.vercel.app') ||
        origin.includes('onrender.com') ||
        process.env.NODE_ENV !== 'production'
      ) {
        callback(null, true);
      } else {
        // Allow in production rather than throwing fatal error
        callback(null, true);
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
app.use(morgan('dev'));

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'FinConfidence API',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development',
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/goals', goalsRoutes);
app.use('/api/spend', spendRoutes);
app.use('/api/insights', insightsRoutes);
app.use('/api/broker', brokerRoutes);
app.use('/api/market', marketRoutes);
app.use('/api/bank-accounts', bankAccountsRoutes);







// Error Handling
app.use(notFoundHandler);
app.use(globalErrorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`🚀 FinConfidence API Server running on port ${PORT}`);
  console.log(`🌐 Allowed Client Origin: ${CLIENT_ORIGIN}`);
  console.log(`🩺 Health check: http://localhost:${PORT}/api/health`);
  console.log(`=========================================`);
});

export default app;
