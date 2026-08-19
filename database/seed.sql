-- database/seed.sql

-- 1. Insert Sample Room Types
INSERT INTO room_types (name, description, base_price_per_night, capacity) VALUES
('Standard Single', 'A cozy single room with a desk and queen bed.', 50.00, 1),
('Deluxe Double', 'Spacious double room with balcony and city view.', 90.00, 2),
('Executive Suite', 'Luxury suite with private lounge and king bed.', 180.00, 4),
('Conference Room A', 'Large meeting room equipped with projector and whiteboard.', 250.00, 15);

-- 2. Insert Sample Rooms
INSERT INTO rooms (room_number, room_type_id, status) VALUES
('101', 1, 'available'),
('102', 1, 'available'),
('201', 2, 'available'),
('202', 2, 'available'),
('301', 3, 'available'),
('CONF-1', 4, 'available');

-- 3. Insert Sample Users
-- Note: Replace password hashes with real bcrypt hashes once auth is connected
INSERT INTO users (full_name, email, password_hash, role) VALUES
('Admin User', 'admin@example.com', '$2b$10$SampleHashForAdmin1234567890', 'admin'),
('John Doe', 'john@example.com', '$2b$10$SampleHashForCustomer123456', 'customer');

-- 4. Insert Sample Booking
INSERT INTO bookings (user_id, room_id, check_in, check_out, total_price, status) VALUES
(2, 3, '2026-09-01', '2026-09-05', 360.00, 'confirmed');