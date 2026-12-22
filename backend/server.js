import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/authRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import sessionRoutes from './routes/sessionRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import iaasRoutes from './routes/iaasRoutes.js';
import { seedDatabase } from './data/seedData.js';
import { db } from './config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;

// Enable CORS and allow iframe embedding for IaaS widgets
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key']
}));

// Set frame-ancestors header so 3rd party ATS can embed candidate widget via iframe
app.use((req, res, next) => {
  res.removeHeader('X-Frame-Options'); // Allow embedding in iframes
  res.setHeader('Content-Security-Policy', 'frame-ancestors *');
  next();
});

app.use(express.json());

// Initialize database with seed data
seedDatabase();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/v1/iaas', iaasRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    platform: 'ITS - Interview Tracking System',
    version: '1.0.0',
    ai_mode: process.env.AI_MODE || 'mock',
    has_gemini_key: !!process.env.GEMINI_API_KEY,
    database: {
      interviews: db.collection('interviews').count(),
      sessions: db.collection('interview_sessions').count(),
      reports: db.collection('reports').count()
    },
    timestamp: new Date().toISOString()
  });
});

// Serve frontend production build if available
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(frontendDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  const indexPath = path.join(frontendDist, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(200).send(`
        <html>
          <body style="font-family: sans-serif; padding: 40px; text-align: center;">
            <h2>ITS - Interview Tracking System API Server is Running on port ${PORT}</h2>
            <p>Start the frontend dev server or run build.</p>
          </body>
        </html>
      `);
    }
  });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`[Server] ITS Backend running at http://localhost:${PORT}`);
    console.log(`[AI Engine] Mode: ${process.env.AI_MODE || 'mock'} (Dual: Gemini & Heuristic Mock)`);
    console.log(`[IaaS API] Active under /api/v1/iaas`);
    console.log(`=======================================================`);
  });
}

export default app;
