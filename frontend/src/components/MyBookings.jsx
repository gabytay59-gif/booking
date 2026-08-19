// frontend/src/components/MyBookings.jsx
import React, { useEffect, useState } from 'react';
import { bookingService } from '../services/bookingService';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Filter and sort states
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('soonest');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const data = await bookingService.getUserBookings();
      setBookings(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch bookings.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId) => {
    if (!bookingId) return;
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;

    setMessage('');
    setError('');

    try {
      await bookingService.cancelBooking(bookingId);
      setMessage('Reservation successfully cancelled.');
      setBookings((prev) =>
        prev.map((b) => {
          const currentId = b.booking_id || b.id;
          return currentId === bookingId ? { ...b, status: 'cancelled' } : b;
        })
      );
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to cancel reservation.');
    }
  };

  const getStatusBadge = (status) => {
    const s = status?.toLowerCase().replace('_', '-');
    switch (s) {
      case 'confirmed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'checked-in':
      case 'checkedin':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'checked-out':
      case 'checkedout':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'cancelled':
      default:
        return 'bg-rose-50 text-rose-700 border-rose-200';
    }
  };

  // Filter and Sort logic
  const filteredAndSortedBookings = bookings
    .filter((item) => {
      if (filterStatus === 'all') return true;
      const itemStatus = item.status?.toLowerCase().replace('_', '-');
      return itemStatus === filterStatus;
    })
    .sort((a, b) => {
      const dateA = new Date(a.check_in);
      const dateB = new Date(b.check_in);
      if (sortBy === 'soonest') {
        return dateA - dateB;
      } else if (sortBy === 'latest') {
        return dateB - dateA;
      }
      return 0;
    });

  // Count helpers for tabs
  const getCount = (statusKey) => {
    if (statusKey === 'all') return bookings.length;
    return bookings.filter((b) => {
      const s = b.status?.toLowerCase().replace('_', '-');
      return s === statusKey;
    }).length;
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 space-y-3">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-medium text-slate-500">Loading your reservations...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 mb-6 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Reservations</h1>
          <p className="text-sm text-slate-500 mt-1">Manage and review your upcoming and active room stays.</p>
        </div>
        
        {/* Sort Dropdown */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
          <label className="text-xs font-semibold text-slate-500">Sort by:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-xs font-semibold bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer shadow-sm"
          >
            <option value="soonest">Check-in: Soonest First</option>
            <option value="latest">Check-in: Latest First</option>
          </select>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 bg-slate-100 p-1.5 rounded-2xl">
        {[
          { key: 'all', label: 'All' },
          { key: 'confirmed', label: 'Confirmed' },
          { key: 'checked-in', label: 'Checked-In' },
          { key: 'checked-out', label: 'Checked-Out' },
          { key: 'cancelled', label: 'Cancelled' },
        ].map((tab) => {
          const count = getCount(tab.key);
          const isActive = filterStatus === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setFilterStatus(tab.key)}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                isActive
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${isActive ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-200 text-slate-600'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Notifications */}
      {message && (
        <div className="mb-6 p-4 text-sm text-emerald-800 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between">
          <span>{message}</span>
          <button onClick={() => setMessage('')} className="text-emerald-600 hover:text-emerald-900 text-xs font-bold cursor-pointer">DISMISS</button>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 text-sm text-rose-800 bg-rose-50 rounded-xl border border-rose-200 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-rose-600 hover:text-rose-900 text-xs font-bold cursor-pointer">DISMISS</button>
        </div>
      )}

      {/* Booking List */}
      {filteredAndSortedBookings.length === 0 ? (
        <div className="bg-slate-50 rounded-2xl p-12 text-center border-2 border-dashed border-slate-200">
          <svg className="mx-auto h-12 w-12 text-slate-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <h3 className="text-base font-semibold text-slate-900">No reservations found</h3>
          <p className="text-sm text-slate-500 mt-1">
            {filterStatus === 'all' 
              ? "You haven't booked any rooms yet." 
              : `No reservations with status "${filterStatus}" found.`}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredAndSortedBookings.map((item, index) => {
            const currentBookingId = item.booking_id || item.id;
            const statusLower = item.status?.toLowerCase().replace('_', '-');
            const canCancel = statusLower === 'confirmed';

            return (
              <div
                key={currentBookingId || index}
                className={`bg-white rounded-2xl border p-5 sm:p-6 transition-all duration-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${
                  statusLower === 'cancelled' || statusLower === 'checked-out'
                    ? 'border-slate-200 bg-slate-50/60 opacity-80'
                    : 'border-slate-200 hover:border-slate-300 hover:shadow-sm'
                }`}
              >
                {/* Left Side: Room Info & Status */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                      Room #{item.room_number}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 tracking-wide uppercase">
                      {item.room_type_name}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusBadge(item.status)}`}>
                      ● {item.status ? item.status.toUpperCase().replace('-', ' ') : 'UNKNOWN'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Booking ID: <span className="font-mono text-slate-600">{currentBookingId}</span>
                  </p>
                </div>

                {/* Middle Section: Clean Dates & Price Columns */}
                <div className="grid grid-cols-3 gap-4 sm:gap-8 w-full md:w-auto py-3 md:py-0 border-y md:border-y-0 border-slate-100">
                  <div>
                    <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Check-in</span>
                    <span className="text-sm font-bold text-slate-800">{new Date(item.check_in).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Check-out</span>
                    <span className="text-sm font-bold text-slate-800">{new Date(item.check_out).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Price</span>
                    <span className="text-sm font-black text-indigo-600">${Number(item.total_price).toFixed(2)}</span>
                  </div>
                </div>

                {/* Right Side: Action Button */}
                <div className="w-full md:w-auto flex justify-end">
                  {canCancel ? (
                    <button
                      onClick={() => handleCancel(currentBookingId)}
                      className="w-full md:w-auto px-4 py-2 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl hover:bg-rose-600 hover:text-white transition-all duration-150 cursor-pointer shadow-sm active:scale-95"
                    >
                      Cancel Booking
                    </button>
                  ) : (
                    <span className="text-xs font-medium text-slate-400 italic">
                      {statusLower === 'cancelled' ? 'Cancelled' : 'Action unavailable'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}