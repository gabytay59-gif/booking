import axios from 'axios';

const API_URL = 'http://localhost:5000/api'; // Adjust if your public routes use a different base

export const publicService = {
  getPublicRoomTypes: async () => {
    // Note: Ensure your backend has a public route for this, e.g., GET /api/room-types or /api/rooms/public
    const response = await axios.get(`${API_URL}/room-types`); 
    return response.data;
  }
};