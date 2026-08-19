// frontend/src/components/RoomList.jsx
import React, { useEffect, useState, useMemo } from 'react';
import { roomService } from '../services/roomService';
import { bookingService } from '../services/bookingService';

export default function RoomList({ user }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filtering
  const [filterType, setFilterType] = useState('All');

  // Modal state & Animation trigger
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const data = await roomService.getAllRooms();
      const roomList = Array.isArray(data) ? data : (data?.rooms || data?.data || []);
      setRooms(roomList);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch rooms.');
    } finally {
      setLoading(false);
    }
  };

  // Get unique room types for filtering
  const roomTypes = useMemo(() => {
    const types = ['All', ...new Set(rooms.map(r => r.type_name || r.room_type_name || 'Standard'))];
    return types;
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    if (filterType === 'All') return rooms;
    return rooms.filter(r => (r.type_name || r.room_type_name || 'Standard') === filterType);
  }, [rooms, filterType]);

  const handleOpenModal = (room) => {
    setSelectedRoom(room);
    setBookingMessage('');
    setBookingError('');
    setCheckIn('');
    setCheckOut('');
    setIsModalOpen(true); // Triggers entry transition
  };

  const handleCloseModal = () => {
    setIsModalOpen(false); // Triggers exit transition before unmounting
    setTimeout(() => {
      setSelectedRoom(null);
    }, 200); // Matches transition duration
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setBookingMessage('');
    setBookingError('');
    try {
      await bookingService.createBooking({
        room_id: selectedRoom.room_id || selectedRoom.id,
        check_in: checkIn,
        check_out: checkOut,
      });
      setBookingMessage('Booking created successfully!');
      setTimeout(() => {
        handleCloseModal();
      }, 1500);
    } catch (err) {
      setBookingError(err.response?.data?.error || 'Failed to create booking.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64 text-slate-500 font-medium">Loading rooms...</div>
  );

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Header & Filters */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-4">Available Rooms</h1>
        <div className="flex flex-wrap gap-2">
          {roomTypes.map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-1.5 text-xs font-bold rounded-full transition-all cursor-pointer ${
                filterType === type 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Room Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRooms.map((room) => {
          const roomImage = room.image_url || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80';
          const roomNumber = room.room_number || room.number || 'N/A';
          const roomTypeName = room.type_name || room.room_type_name || 'Standard';
          const roomPrice = Number(room.base_price_per_night || room.price || 0).toFixed(0);

          return (
            <div key={room.room_id || room.id} className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:border-indigo-200 transition-all duration-300 flex flex-col">
              <div className="h-48 overflow-hidden bg-slate-100">
                <img 
                  src={roomImage} 
                  alt={`Room ${roomNumber}`} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6 flex-grow flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">{roomTypeName}</span>
                  <span className="text-lg font-black text-slate-900">${roomPrice}<span className="text-[10px] font-medium text-slate-400">/night</span></span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Room #{roomNumber}</h3>
                <p className="text-sm text-slate-500 mb-4 flex-grow line-clamp-2">{room.description || 'Premium accommodation with modern amenities.'}</p>
                
                <button
                  onClick={() => handleOpenModal(room)}
                  className="w-full py-3 text-sm font-bold text-white bg-slate-900 rounded-xl hover:bg-indigo-600 transition-colors shadow-sm cursor-pointer"
                >
                  Book Now
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Booking Modal with Smooth Transition & Image Header */}
      {selectedRoom && (
        <div className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 transition-opacity duration-200 ${isModalOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
          <div className={`bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-100 transform transition-all duration-200 ${isModalOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'}`}>
            
            {/* Modal Image Header */}
            <div className="relative h-36 bg-slate-100">
              <img 
                src={selectedRoom.image_url || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80'} 
                alt="Selected Room" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/30 to-transparent flex items-end p-5">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-indigo-300 bg-indigo-950/60 px-2 py-0.5 rounded-md">
                    {selectedRoom.type_name || selectedRoom.room_type_name || 'Standard'}
                  </span>
                  <h2 className="text-lg font-bold text-white mt-1">
                    Room #{selectedRoom.room_number || selectedRoom.number}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="absolute top-3 right-3 w-8 h-8 bg-black/40 hover:bg-black/60 text-white rounded-full flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
              >
                &times;
              </button>
            </div>

            {/* Form Section */}
            <div className="p-6">
              {bookingMessage && (
                <div className="mb-4 p-3 text-xs font-bold text-emerald-800 bg-emerald-50 rounded-xl border border-emerald-200">
                  {bookingMessage}
                </div>
              )}

              {bookingError && (
                <div className="mb-4 p-3 text-xs font-bold text-rose-800 bg-rose-50 rounded-xl border border-rose-200">
                  {bookingError}
                </div>
              )}

              <form onSubmit={handleCreateBooking} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Check-in Date</label>
                  <input 
                    type="date" 
                    required 
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)} 
                    className="w-full px-3 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Check-out Date</label>
                  <input 
                    type="date" 
                    required 
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)} 
                    className="w-full px-3 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                  />
                </div>
                
                <div className="flex gap-3 pt-4 border-t border-slate-100">
                  <button 
                    type="button" 
                    onClick={handleCloseModal} 
                    className="flex-1 py-3 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={submitting} 
                    className="flex-1 py-3 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors disabled:opacity-50 cursor-pointer shadow-sm"
                  >
                    {submitting ? 'Confirming...' : 'Confirm Reservation'}
                  </button>
                </div>
              </form>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}