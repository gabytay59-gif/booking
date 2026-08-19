// backend/routes/bookingRoutes.js
import express from 'express';
import { getAllBookings, createBooking, cancelBooking } from '../controllers/bookingController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply verifyToken to secure booking routes
router.get('/', verifyToken, getAllBookings);
router.post('/', verifyToken, createBooking);

// Add the DELETE route for cancelling bookings
router.delete('/:id', verifyToken, cancelBooking);

export default router;