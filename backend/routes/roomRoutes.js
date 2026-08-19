// backend/routes/roomRoutes.js
import express from 'express';
import { getAllRooms } from '../controllers/roomController.js';
import { getAllRoomTypes } from '../controllers/adminController.js';

const router = express.Router();

// Maps to GET /api/rooms
router.get('/rooms', getAllRooms);

// Maps to GET /api/room-types (used by the public landing page)
router.get('/room-types', getAllRoomTypes);

export default router;