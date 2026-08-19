import { query } from '../config/db.js';

// Get all bookings with joined user and room details
export const getAllBookings = async (req, res) => {
  try {
    const bookingsQuery = `
      SELECT 
        b.id,
        b.user_id,
        u.email AS user_email,
        u.email AS user_name,
        r.room_number,
        rt.name AS room_type_name,
        b.check_in,
        b.check_out,
        b.total_price,
        b.status,
        b.created_at
      FROM bookings b
      LEFT JOIN users u ON b.user_id = u.id
      LEFT JOIN rooms r ON b.room_id = r.id
      LEFT JOIN room_types rt ON r.room_type_id = rt.id
      ORDER BY b.created_at DESC;
    `;

    const result = await query(bookingsQuery);

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching all bookings:', err);
    res.status(500).json({ error: err.message || 'Failed to retrieve bookings.' });
  }
};

// Get admin stats & room types overview
export const getAdminOverview = async (req, res) => {
  try {
    const statsQuery = `
      SELECT 
        (SELECT COUNT(*) FROM bookings) AS total_bookings,
        (SELECT COUNT(*) FROM bookings WHERE status = 'confirmed') AS confirmed_bookings,
        (SELECT COUNT(*) FROM bookings WHERE status = 'cancelled') AS cancelled_bookings,
        (SELECT COALESCE(SUM(total_price), 0) FROM bookings WHERE status = 'confirmed') AS total_revenue
    `;

    const roomTypesQuery = `
      SELECT id, name, base_price_per_night, capacity, description, image_url 
      FROM room_types 
      ORDER BY id ASC;
    `;

    const stats = await query(statsQuery);
    const roomTypes = await query(roomTypesQuery);

    res.status(200).json({
      stats: stats.rows[0],
      roomTypes: roomTypes.rows
    });
  } catch (err) {
    console.error('Error fetching admin overview:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get all room types directly (Fixes the 404 Not Found error on /api/room-types)
export const getAllRoomTypes = async (req, res) => {
  try {
    const result = await query(
      `SELECT id, name, base_price_per_night, capacity, description, image_url 
       FROM room_types 
       ORDER BY id ASC;`
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching room types:', err);
    res.status(500).json({ error: err.message || 'Failed to retrieve room types.' });
  }
};

// Create a physical room with flexible room type handling
export const createRoom = async (req, res) => {
  const { 
    room_number, 
    room_type_id, 
    new_room_type_name, 
    base_price_per_night, 
    capacity, 
    description,
    image_url, 
    status 
  } = req.body;

  if (!room_number || !room_number.toString().trim()) {
    return res.status(400).json({ error: 'Room number is required.' });
  }

  try {
    let resolvedRoomTypeId = room_type_id;

    if (!resolvedRoomTypeId && new_room_type_name && new_room_type_name.trim()) {
      const cleanName = new_room_type_name.trim();

      const existingType = await query(
        `SELECT id FROM room_types WHERE LOWER(name) = LOWER($1);`,
        [cleanName]
      );

      if (existingType.rows.length > 0) {
        resolvedRoomTypeId = existingType.rows[0].id;
      } else {
        const parsedPrice = parseFloat(base_price_per_night) || 100.00;
        const parsedCapacity = parseInt(capacity, 10) || 2;

        if (parsedPrice < 0) {
          return res.status(400).json({ error: 'base_price_per_night must be non-negative.' });
        }
        if (parsedCapacity <= 0) {
          return res.status(400).json({ error: 'Capacity must be greater than 0.' });
        }

        const insertedType = await query(
          `INSERT INTO room_types (name, base_price_per_night, capacity, description, image_url)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id;`,
          [cleanName, parsedPrice, parsedCapacity, description ? description.trim() : '', image_url ? image_url.trim() : null]
        );

        resolvedRoomTypeId = insertedType.rows[0].id;
      }
    }

    if (!resolvedRoomTypeId) {
      return res.status(400).json({ 
        error: 'Please select an existing room type from the dropdown or provide a valid custom room type name.' 
      });
    }

    const roomResult = await query(
      `INSERT INTO rooms (room_number, room_type_id, status)
       VALUES ($1, $2, $3)
       RETURNING *;`,
      [room_number.toString().trim(), parseInt(resolvedRoomTypeId, 10), status || 'available']
    );

    res.status(201).json({
      message: `Room ${room_number} created successfully.`,
      room: roomResult.rows[0]
    });
  } catch (err) {
    console.error('Error creating physical room:', err);
    if (err.code === '23505') {
      return res.status(400).json({ error: `Room number "${room_number}" already exists.` });
    }
    res.status(500).json({ error: err.message || 'Failed to create room.' });
  }
};

// Create a new room type (Standalone)
export const createRoomType = async (req, res) => {
  const { name, base_price_per_night, capacity, description, image_url } = req.body;

  if (!name || base_price_per_night == null) {
    return res.status(400).json({ error: 'Name and base_price_per_night are required.' });
  }

  const parsedPrice = parseFloat(base_price_per_night);
  const parsedCapacity = parseInt(capacity, 10) || 2;

  if (isNaN(parsedPrice) || parsedPrice < 0) {
    return res.status(400).json({ error: 'base_price_per_night must be a valid non-negative number.' });
  }

  if (isNaN(parsedCapacity) || parsedCapacity <= 0) {
    return res.status(400).json({ error: 'Capacity must be an integer greater than 0.' });
  }

  try {
    const result = await query(
      `INSERT INTO room_types (name, base_price_per_night, capacity, description, image_url)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *;`,
      [name.trim(), parsedPrice, parsedCapacity, description ? description.trim() : '', image_url ? image_url.trim() : null]
    );

    res.status(201).json({
      message: 'Room type created successfully.',
      roomType: result.rows[0]
    });
  } catch (err) {
    console.error('Error creating room type:', err);
    res.status(500).json({ error: err.message || 'Failed to create room type.' });
  }
};

// Update base price, capacity, name, description, or image_url for a room type
export const updateRoomType = async (req, res) => {
  const { id } = req.params;
  const { base_price_per_night, capacity, name, description, image_url } = req.body;

  if (!base_price_per_night || isNaN(parseFloat(base_price_per_night))) {
    return res.status(400).json({ error: 'Valid base_price_per_night is required.' });
  }

  try {
    const result = await query(
      `UPDATE room_types 
       SET 
          base_price_per_night = $1,
          capacity = COALESCE($2, capacity),
          name = COALESCE($3, name),
          description = COALESCE($4, description),
          image_url = COALESCE($5, image_url)
       WHERE id = $6
       RETURNING *;`,
      [
        parseFloat(base_price_per_night),
        capacity ? parseInt(capacity, 10) : null,
        name ? name.trim() : null,
        description ? description.trim() : null,
        image_url !== undefined ? (image_url ? image_url.trim() : null) : null,
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: `Room type #${id} not found.` });
    }

    res.status(200).json({
      message: 'Room type updated successfully.',
      roomType: result.rows[0]
    });
  } catch (err) {
    console.error('Error updating room type:', err);
    res.status(500).json({ error: err.message });
  }
};

// Delete a room type
export const deleteRoomType = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await query('DELETE FROM room_types WHERE id = $1 RETURNING *;', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: `Room type #${id} not found.` });
    }

    res.status(200).json({ message: 'Room type deleted successfully.' });
  } catch (err) {
    console.error('Error deleting room type:', err);
    res.status(500).json({ error: 'Failed to delete. Ensure no active bookings depend on this room type.' });
  }
};

// Override a booking's status
export const updateBookingStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: 'Status is required.' });
  }

  const cleanStatus = status.toString().trim().toLowerCase();
  const validStatuses = ['confirmed', 'cancelled', 'completed', 'pending'];

  if (!validStatuses.includes(cleanStatus)) {
    return res.status(400).json({ 
      error: `Invalid status "${status}". Must be one of: ${validStatuses.join(', ')}` 
    });
  }

  try {
    const result = await query(
      `UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *;`,
      [cleanStatus, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: `Booking #${id} not found.` });
    }

    res.status(200).json({
      message: `Booking status successfully updated to ${cleanStatus}.`,
      booking: result.rows[0]
    });
  } catch (err) {
    console.error('Error updating booking status:', err);
    res.status(500).json({ error: err.message });
  }
};