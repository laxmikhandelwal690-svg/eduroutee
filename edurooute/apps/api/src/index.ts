import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { connectDB } from './config/database.js';
import authRoutes from './routes/auth.js';
import courseRoutes from './routes/courses.js';
import roadmapRoutes from './routes/roadmaps.js';
import assessmentRoutes from './routes/assessments.js';
import enrollmentRoutes from './routes/enrollments.js';
import userRoutes from './routes/users.js';
import buddyRoutes from './routes/buddy.js';
import leaderboardRoutes from './routes/leaderboard.js';
import internshipRoutes from './routes/internships.js';
import eventRoutes from './routes/events.js';
import rewardRoutes from './routes/rewards.js';
import companyRoutes from './routes/companies.js';
import softSkillRoutes from './routes/softSkills.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/roadmaps', roadmapRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/buddy', buddyRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/rewards', rewardRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/soft-skills', softSkillRoutes);

// API Docs endpoint
app.get('/api/docs', (_req, res) => {
  res.json({
    name: 'EDUROUTE API',
    version: '1.0.0',
    endpoints: [
      { path: '/api/auth/*', description: 'Authentication routes' },
      { path: '/api/courses/*', description: 'Course management' },
      { path: '/api/roadmaps/*', description: 'Learning roadmaps' },
      { path: '/api/assessments/*', description: 'Quiz and assessments' },
      { path: '/api/enrollments/*', description: 'User enrollments' },
      { path: '/api/users/*', description: 'User management' },
      { path: '/api/buddy/*', description: 'AI Buddy chat' },
      { path: '/api/leaderboard/*', description: 'Leaderboard and rankings' },
      { path: '/api/internships/*', description: 'Internship listings' },
      { path: '/api/events/*', description: 'Events management' },
      { path: '/api/rewards/*', description: 'Rewards and achievements' },
      { path: '/api/companies/*', description: 'Company profiles' },
      { path: '/api/soft-skills/*', description: 'Soft skills module' },
    ],
  });
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(err && typeof err === 'object' && 'status' in err ? (err as { status: number }).status : 500).json({
    error: err && typeof err === 'object' && 'message' in err ? (err as { message: string }).message : 'Internal server error',
  });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`
🚀 EDUROUTE API Server running on http://localhost:${PORT}
📚 API docs available at http://localhost:${PORT}/api/docs
    `);
  });
};

startServer();
