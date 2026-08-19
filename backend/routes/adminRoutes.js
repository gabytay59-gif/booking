import express from 'express';
import { 
  getAdminOverview, 
  getAllBookings,
  createRoom, 
  createRoomType, 
  updateRoomType, 
  deleteRoomType, 
  updateBookingStatus,
  getAllRoomTypes // <-- 1. Import the function
} from '../controllers/adminController.js';
import { verifyToken, verifyAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply admin authentication middleware to all routes in this file
router.use(verifyToken, verifyAdmin);

// Overview & Bookings
router.get('/overview', getAdminOverview);
router.get('/bookings', getAllBookings);
router.patch('/bookings/:id/status', updateBookingStatus);

// Physical Rooms
router.post('/rooms', createRoom);

// Room Types CRUD
router.get('/room-types', getAllRoomTypes); // <-- 2. Register the GET route here
router.post('/room-types', createRoomType);
router.put('/room-types/:id', updateRoomType);
router.delete('/room-types/:id', deleteRoomType);

export default router;