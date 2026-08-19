// backend/server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { query } from './config/db.js';

import roomRoutes from './routes/roomRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health Check & Database Test Route
app.get('/api/test-db', async (req, res) => {
  try {
    const result = await query('SELECT count(*) FROM rooms;');
    res.status(200).json({
      message: 'Database connection successful!',
      total_rooms: result.rows[0].count
    });
  } catch (err) {
    console.error('--- SUPABASE CONNECTION ERROR ---');
    console.error(err);
    res.status(500).json({ 
      error: 'Failed to connect to database', 
      details: err.message 
    });
  }
});

// API Routes
app.use('/api', roomRoutes);       // Handles /api/rooms and /api/room-types
app.use('/api/bookings', bookingRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong on the server!' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});