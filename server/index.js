import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import apiRouter from './routes/api.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS with preflight requests
app.use(cors({
  origin: '*', // For local dev, allow requests from Vite dev server
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple Console Request Logger
app.use((req, res, next) => {
  const stamp = new Date().toISOString().split('T')[1].slice(0, 8);
  console.log(`[${stamp}] ${req.method} ${req.url}`);
  next();
});

// Create uploads directory if it does not exist
const uploadsPath = path.join(process.cwd(), '../uploads');
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}

// Serve uploaded images statically
app.use('/uploads', express.static(uploadsPath));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Register API routes
app.use('/api', apiRouter);

// Global 404 Error handler
app.use((req, res, next) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

// Global central exception handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Exception:', err);
  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(` P&A Table Club Server running on port ${PORT}`);
  console.log(` API Endpoint: http://localhost:${PORT}/api`);
  console.log(` Health Check: http://localhost:${PORT}/health`);
  console.log(`=================================================`);
});
