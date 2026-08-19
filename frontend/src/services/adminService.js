// frontend/src/services/adminService.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/admin'; // Update base URL if needed

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return { headers: { Authorization: `Bearer ${token}` } };
};

export const adminService = {
  getOverview: async () => {
    const response = await axios.get(`${API_URL}/overview`, getAuthHeaders());
    return response.data;
  },
  
  // Physical Room creation (supports room_type_id OR new_room_type_name)
  createRoom: async (data) => {
    const response = await axios.post(`${API_URL}/rooms`, data, getAuthHeaders());
    return response.data;
  },

  createRoomType: async (data) => {
    const response = await axios.post(`${API_URL}/room-types`, data, getAuthHeaders());
    return response.data;
  },

  updateRoomType: async (id, data) => {
    const response = await axios.put(`${API_URL}/room-types/${id}`, data, getAuthHeaders());
    return response.data;
  },

  deleteRoomType: async (id) => {
    const response = await axios.delete(`${API_URL}/room-types/${id}`, getAuthHeaders());
    return response.data;
  },

  updateBookingStatus: async (id, status) => {
    const response = await axios.patch(`${API_URL}/bookings/${id}/status`, { status }, getAuthHeaders());
    return response.data;
  }
};