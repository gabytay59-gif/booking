// backend/controllers/roomController.js
import { query } from '../config/db.js';

export const getAllRooms = async (req, res) => {
  try {
    const result = await query(`
      SELECT 
        r.id AS room_id, 
        r.room_number, 
        r.status, 
        rt.id AS room_type_id,
        rt.name AS type_name, 
        rt.description, 
        rt.base_price_per_night, 
        rt.capacity,
        rt.image_url
      FROM rooms r 
      JOIN room_types rt ON r.room_type_id = rt.id
      ORDER BY r.room_number ASC;
    `);
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching rooms:', err);
    res.status(500).json({ error: err.message });
  }
};