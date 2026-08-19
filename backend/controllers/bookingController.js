// backend/controllers/bookingController.js
import { query } from '../config/db.js';

// Fetch bookings (filtered by user_id for regular users, all for admins)
export const getAllBookings = async (req, res) => {
  const userId = req.user?.id;
  const userRole = req.user?.role;

  try {
    let sqlQuery = `
      SELECT 
        b.id AS booking_id,
        b.user_id,
        u.email AS user_email,
        u.email AS user_name,
        b.room_id,
        r.room_number,
        rt.name AS room_type_name,
        b.check_in,
        b.check_out,
        COALESCE(
          NULLIF(CAST(b.total_price AS NUMERIC), 0),
          GREATEST(1, (b.check_out::date - b.check_in::date)) * CAST(rt.base_price_per_night AS NUMERIC)
        ) AS total_price,
        b.status,
        b.created_at
      FROM bookings b
      LEFT JOIN users u ON b.user_id = u.id
      JOIN rooms r ON b.room_id = r.id
      JOIN room_types rt ON r.room_type_id = rt.id
    `;

    const queryParams = [];

    // Filter by user if not an admin
    if (userRole !== 'admin') {
      sqlQuery += ` WHERE b.user_id = $1`;
      queryParams.push(userId);
    }

    sqlQuery += ` ORDER BY b.check_in DESC;`;

    const result = await query(sqlQuery, queryParams);
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching bookings:', err);
    res.status(500).json({ error: err.message });
  }
};

// Create a new booking
export const createBooking = async (req, res) => {
  const { room_id, check_in, check_out, total_price: providedTotalPrice, email } = req.body;
  
  // Use authenticated user ID or fall back to checking/creating user ID by email
  let user_id = req.user?.id;

  if (!room_id || !check_in || !check_out) {
    return res.status(400).json({ 
      error: 'Missing required fields: room_id, check_in, and check_out are required.' 
    });
  }

  try {
    // If user is guest/unauthenticated, resolve user_id by email if passed
    if (!user_id && email) {
      const userCheck = await query(`SELECT id FROM users WHERE LOWER(email) = LOWER($1)`, [email]);
      if (userCheck.rows.length > 0) {
        user_id = userCheck.rows[0].id;
      }
    }

    // 1. Check for booking date conflicts
    const conflictCheck = await query(
      `SELECT id FROM bookings 
       WHERE room_id = $1 
         AND status != 'cancelled'
         AND (check_in < $3 AND check_out > $2)`,
      [room_id, check_in, check_out]
    );

    if (conflictCheck.rows.length > 0) {
      return res.status(400).json({ 
        error: 'Room is not available for the selected date range.' 
      });
    }

    // 2. Determine calculated total price if not provided or zero
    let finalTotalPrice = parseFloat(providedTotalPrice);

    if (isNaN(finalTotalPrice) || finalTotalPrice <= 0) {
      const roomDetails = await query(
        `SELECT rt.base_price_per_night 
         FROM rooms r
         JOIN room_types rt ON r.room_type_id = rt.id
         WHERE r.id = $1`,
        [room_id]
      );

      if (roomDetails.rows.length === 0) {
        return res.status(404).json({ error: 'Selected room not found.' });
      }

      const pricePerNight = parseFloat(roomDetails.rows[0].base_price_per_night || 0);

      const startDate = new Date(check_in);
      const endDate = new Date(check_out);
      const timeDiff = Math.abs(endDate.getTime() - startDate.getTime());
      const numberOfNights = Math.max(1, Math.ceil(timeDiff / (1000 * 3600 * 24)));

      finalTotalPrice = numberOfNights * pricePerNight;
    }

    // 3. Insert new booking record
    const newBooking = await query(
      `INSERT INTO bookings (user_id, room_id, check_in, check_out, total_price, status)
       VALUES ($1, $2, $3, $4, $5, 'confirmed')
       RETURNING *;`,
      [user_id || null, room_id, check_in, check_out, finalTotalPrice]
    );

    res.status(201).json({
      message: 'Booking successfully created!',
      booking: newBooking.rows[0]
    });
  } catch (err) {
    console.error('Error creating booking:', err);
    res.status(500).json({ error: err.message });
  }
};

// Cancel an existing booking
export const cancelBooking = async (req, res) => {
  const bookingId = parseInt(req.params.id, 10);
  const user_id = req.user?.id;

  console.log(`[DEBUG] Received Cancel Request -> Booking ID: ${bookingId}, Auth User ID: ${user_id}`);

  if (isNaN(bookingId)) {
    return res.status(400).json({ error: 'Invalid booking ID provided.' });
  }

  try {
    const bookingCheck = await query('SELECT * FROM bookings WHERE id = $1', [bookingId]);

    if (bookingCheck.rows.length === 0) {
      console.log(`[DEBUG] Booking #${bookingId} not found in database.`);
      return res.status(404).json({ error: `Booking #${bookingId} not found.` });
    }

    const booking = bookingCheck.rows[0];

    if (booking.user_id !== user_id && req.user?.role !== 'admin') {
      console.log(`[DEBUG] Auth mismatch -> Booking owner: ${booking.user_id}, Current user: ${user_id}`);
      return res.status(403).json({ error: 'Unauthorized to cancel this booking.' });
    }

    const updatedBooking = await query(
      `UPDATE bookings SET status = 'cancelled' WHERE id = $1 RETURNING *;`,
      [bookingId]
    );

    console.log(`[DEBUG] Booking #${bookingId} successfully cancelled.`);

    res.status(200).json({
      message: 'Booking successfully cancelled.',
      booking: updatedBooking.rows[0]
    });
  } catch (err) {
    console.error('Error cancelling booking:', err);
    res.status(500).json({ error: err.message });
  }
};