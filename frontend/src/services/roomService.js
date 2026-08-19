// src/services/roomService.js
import api from './api.js';

export const roomService = {
  // Fetch all available rooms
  getAllRooms: async () => {
    const response = await api.get('/rooms');
    return response.data;
  },
};