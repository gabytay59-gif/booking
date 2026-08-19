// frontend/src/components/AdminDashboard.jsx
import React, { useEffect, useState } from 'react';
import { adminService } from '../services/adminService';
import { bookingService } from '../services/bookingService';
import AddRoomModal from './AddRoomModal';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' | 'rates'
  const [bookingFilter, setBookingFilter] = useState('all'); // 'all' | 'confirmed' | 'check in' | 'check out' | 'cancelled'
  const [searchQuery, setSearchQuery] = useState('');

  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Edit Room Type State
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    capacity: '',
    base_price_per_night: '',
    description: '',
    image_url: ''
  });

  // Add Room Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Reset pagination when status filter or search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [bookingFilter, searchQuery]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const fetchBookingsMethod = adminService.getAllBookings || bookingService.getUserBookings;
      
      const [overviewData, allBookings] = await Promise.all([
        adminService.getOverview(),
        fetchBookingsMethod()
      ]);

      setStats(overviewData.stats);
      setRoomTypes(overviewData.roomTypes || []);
      setBookings(allBookings || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await adminService.updateBookingStatus(bookingId, newStatus);
      setMessage(`Booking #${bookingId} status updated to "${newStatus}".`);
      
      setBookings((prev) =>
        prev.map((b) => {
          const id = b.booking_id || b.id;
          return id === bookingId ? { ...b, status: newStatus } : b;
        })
      );
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update booking status.');
    }
  };

  const handleStartEdit = (type) => {
    setEditingId(type.id);
    setEditForm({
      name: type.name || '',
      capacity: type.capacity || 2,
      base_price_per_night: type.base_price_per_night || '',
      description: type.description || '',
      image_url: type.image_url || ''
    });
  };

  const handleSaveRoomType = async (typeId) => {
    try {
      const response = await adminService.updateRoomType(typeId, editForm);
      setMessage('Room type updated successfully.');
      
      const updatedType = response.roomType || editForm;
      setRoomTypes((prev) =>
        prev.map((rt) => (rt.id === typeId ? { ...rt, ...updatedType } : rt))
      );
      setEditingId(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update room type.');
    }
  };

  const handleDeleteRoom = async (typeId) => {
    if (!window.confirm('Are you sure you want to delete this room type?')) return;
    try {
      await adminService.deleteRoomType(typeId);
      setMessage('Room type deleted successfully.');
      setRoomTypes((prev) => prev.filter((rt) => rt.id !== typeId));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete room type.');
    }
  };

  const matchesStatus = (bookingStatus, filter) => {
    if (filter === 'all') return true;
    const s = (bookingStatus || '').toLowerCase();
    const f = filter.toLowerCase();
    
    if (f === 'check in') return s === 'check in' || s === 'checked in' || s === 'checked_in';
    if (f === 'check out') return s === 'check out' || s === 'checked out' || s === 'checked_out';
    return s === f;
  };

  const getGuestEmail = (b) => {
    return b.user_email || b.email || b.user?.email || 'N/A';
  };

  const filteredBookings = bookings.filter((b) => {
    const isStatusMatch = matchesStatus(b.status, bookingFilter);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return isStatusMatch;

    const bId = String(b.booking_id || b.id || '');
    const email = getGuestEmail(b).toLowerCase();
    const guestName = (b.user_name || b.name || b.user?.name || '').toLowerCase();
    const roomNum = String(b.room_number || '');
    const roomType = (b.room_type_name || '').toLowerCase();

    const isSearchMatch =
      email.includes(q) ||
      guestName.includes(q) ||
      bId.includes(q) ||
      roomNum.includes(q) ||
      roomType.includes(q);

    return isStatusMatch && isSearchMatch;
  });

  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentBookings = filteredBookings.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const getStatusBadge = (status) => {
    const s = (status || '').toLowerCase();
    if (s.includes('check in')) return 'bg-blue-100 text-blue-800';
    if (s.includes('check out')) return 'bg-purple-100 text-purple-800';
    if (s === 'confirmed') return 'bg-emerald-100 text-emerald-800';
    if (s === 'cancelled') return 'bg-rose-100 text-rose-800';
    return 'bg-slate-100 text-slate-800';
  };

  const getCount = (filterKey) => {
    return bookings.filter((b) => matchesStatus(b.status, filterKey)).length;
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 space-y-3">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-medium text-slate-500">Loading admin panel...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Title Header */}
      <div className="pb-5 mb-6 border-b border-slate-200">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Manage reservations, update room inventories, and track facility performance.</p>
      </div>

      {/* Alert Messages */}
      {message && (
        <div className="mb-6 p-4 text-sm text-emerald-800 bg-emerald-50 rounded-xl border border-emerald-200 flex justify-between items-center shadow-sm">
          <span>{message}</span>
          <button onClick={() => setMessage('')} className="font-bold text-xs uppercase tracking-wider">Dismiss</button>
        </div>
      )}
      {error && (
        <div className="mb-6 p-4 text-sm text-rose-800 bg-rose-50 rounded-xl border border-rose-200 flex justify-between items-center shadow-sm">
          <span>{error}</span>
          <button onClick={() => setError('')} className="font-bold text-xs uppercase tracking-wider">Dismiss</button>
        </div>
      )}

      {/* Metrics Grid */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Revenue</span>
            <span className="text-2xl font-extrabold text-indigo-600 mt-2">${Number(stats.total_revenue || 0).toFixed(2)}</span>
          </div>
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Bookings</span>
            <span className="text-2xl font-extrabold text-slate-900 mt-2">{stats.total_bookings}</span>
          </div>
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Confirmed</span>
            <span className="text-2xl font-extrabold text-emerald-700 mt-2">{stats.confirmed_bookings}</span>
          </div>
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <span className="text-xs font-semibold text-rose-600 uppercase tracking-wider">Cancelled</span>
            <span className="text-2xl font-extrabold text-rose-700 mt-2">{stats.cancelled_bookings}</span>
          </div>
        </div>
      )}

      {/* Primary Navigation Tabs */}
      <div className="flex gap-6 border-b border-slate-200 mb-6">
        <button
          onClick={() => setActiveTab('bookings')}
          className={`pb-3 text-sm font-semibold transition-all ${
            activeTab === 'bookings'
              ? 'border-b-2 border-indigo-600 text-indigo-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Reservations ({bookings.length})
        </button>
        <button
          onClick={() => setActiveTab('rates')}
          className={`pb-3 text-sm font-semibold transition-all ${
            activeTab === 'rates'
              ? 'border-b-2 border-indigo-600 text-indigo-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Manage Room Types ({roomTypes.length})
        </button>
      </div>

      {/* Tab 1: Bookings Management */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl">
              {[
                { id: 'all', label: 'All' },
                { id: 'confirmed', label: 'Confirmed' },
                { id: 'check in', label: 'Check In' },
                { id: 'check out', label: 'Check Out' },
                { id: 'cancelled', label: 'Cancelled' }
              ].map((tab) => {
                const isActive = bookingFilter === tab.id;
                const count = getCount(tab.id);
                return (
                  <button
                    key={tab.id}
                    onClick={() => setBookingFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                        isActive ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder="Search email, ID, or room..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-300 text-xs rounded-xl pl-3 pr-8 py-2 font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all shadow-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-semibold">
                  <tr>
                    <th className="p-4">ID</th>
                    <th className="p-4">Guest Email</th>
                    <th className="p-4">Room</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Check-In</th>
                    <th className="p-4">Check-Out</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {currentBookings.length > 0 ? (
                    currentBookings.map((b) => {
                      const bId = b.booking_id || b.id;
                      const guestEmail = getGuestEmail(b);
                      const currentStatus = (b.status || 'confirmed').toLowerCase();

                      return (
                        <tr key={bId} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-4 font-bold text-slate-900">#{bId}</td>
                          <td className="p-4 font-medium text-slate-800">{guestEmail}</td>
                          <td className="p-4">Room {b.room_number}</td>
                          <td className="p-4">{b.room_type_name}</td>
                          <td className="p-4">{new Date(b.check_in).toLocaleDateString()}</td>
                          <td className="p-4">{new Date(b.check_out).toLocaleDateString()}</td>
                          <td className="p-4 font-semibold text-slate-900">${Number(b.total_price || 0).toFixed(2)}</td>
                          <td className="p-4">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold capitalize ${getStatusBadge(
                                currentStatus
                              )}`}
                            >
                              {currentStatus}
                            </span>
                          </td>
                          <td className="p-4">
                            <select
                              value={
                                currentStatus.includes('check in')
                                  ? 'check in'
                                  : currentStatus.includes('check out')
                                  ? 'check out'
                                  : currentStatus
                              }
                              onChange={(e) => handleStatusChange(bId, e.target.value)}
                              className="bg-slate-50 border border-slate-300 text-xs rounded-lg p-1.5 font-medium focus:ring-indigo-500 focus:border-indigo-500 capitalize cursor-pointer"
                            >
                              <option value="confirmed">Confirmed</option>
                              <option value="check in">Check In</option>
                              <option value="check out">Check Out</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="9" className="p-8 text-center text-slate-400">
                        No reservations found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {filteredBookings.length > 0 && (
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                <div>
                  Showing <span className="font-semibold text-slate-900">{startIndex + 1}</span> to{' '}
                  <span className="font-semibold text-slate-900">
                    {Math.min(startIndex + itemsPerPage, filteredBookings.length)}
                  </span>{' '}
                  of <span className="font-semibold text-slate-900">{filteredBookings.length}</span> entries
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors"
                  >
                    Previous
                  </button>
                  <span className="font-semibold px-2">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Manage Room Types (With Redesigned Inventory Cards & Conditional Button) */}
      {activeTab === 'rates' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-base font-bold text-slate-900">Room Inventory</h2>
              <p className="text-xs text-slate-500 mt-0.5">Manage types, pricing, and descriptions for your listings.</p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5"
            >
              <span>+ Add Room</span>
            </button>
          </div>

          <div className="grid gap-4">
            {roomTypes.map((type) => {
              const isEditing = editingId === type.id;

              return (
                <div key={type.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-slate-300 transition-all">
                  {isEditing ? (
                    <div className="space-y-3 text-xs">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <span className="font-bold text-slate-900 uppercase tracking-wider">Editing Room Type</span>
                        <button onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-700 font-semibold mb-1">Room Type Name</label>
                          <input
                            type="text"
                            value={editForm.name}
                            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                            className="w-full border border-slate-300 rounded-lg p-2 font-medium text-slate-900 bg-slate-50"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-700 font-semibold mb-1">Image URL</label>
                          <input
                            type="url"
                            placeholder="https://example.com/image.jpg"
                            value={editForm.image_url}
                            onChange={(e) => setEditForm({ ...editForm, image_url: e.target.value })}
                            className="w-full border border-slate-300 rounded-lg p-2 font-medium text-slate-900 bg-slate-50"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-700 font-semibold mb-1">Capacity (Guests)</label>
                          <input
                            type="number"
                            value={editForm.capacity}
                            onChange={(e) => setEditForm({ ...editForm, capacity: e.target.value })}
                            className="w-full border border-slate-300 rounded-lg p-2 font-medium text-slate-900 bg-slate-50"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-700 font-semibold mb-1">Price / Night ($)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={editForm.base_price_per_night}
                            onChange={(e) => setEditForm({ ...editForm, base_price_per_night: e.target.value })}
                            className="w-full border border-slate-300 rounded-lg p-2 font-medium text-slate-900 bg-slate-50"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Description</label>
                        <textarea
                          rows="2"
                          value={editForm.description}
                          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                          className="w-full border border-slate-300 rounded-lg p-2 font-medium text-slate-900 bg-slate-50"
                        />
                      </div>
                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          onClick={() => setEditingId(null)}
                          className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleSaveRoomType(type.id)}
                          className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 shadow-sm transition-colors"
                        >
                          Save Changes
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between">
                      <div className="flex gap-4 items-start w-full sm:w-auto flex-1">
                        <div className="w-24 h-24 sm:w-28 sm:h-28 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 shrink-0 flex items-center justify-center">
                          {type.image_url ? (
                            <img 
                              src={type.image_url} 
                              alt={type.name} 
                              className="w-full h-full object-cover"
                              onError={(e) => { e.target.style.display = 'none'; }}
                            />
                          ) : (
                            <span className="text-[10px] font-bold text-slate-400 uppercase">No Image</span>
                          )}
                        </div>

                        <div className="space-y-1.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-extrabold text-slate-900 text-base">{type.name}</h3>
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-[10px] font-bold uppercase tracking-wider">
                              Capacity: {type.capacity || 'N/A'} Guests
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                            {type.description || 'No description provided.'}
                          </p>
                          <div className="text-sm font-extrabold text-indigo-600 pt-1">
                            ${Number(type.base_price_per_night || 0).toFixed(2)} <span className="text-xs font-normal text-slate-400">/ night</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex sm:flex-col gap-2 w-full sm:w-28 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <button
                          onClick={() => handleStartEdit(type)}
                          className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-all"
                        >
                          Update
                        </button>
                        <button
                          onClick={() => handleDeleteRoom(type.id)}
                          className="flex-1 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/60 rounded-xl text-xs font-bold transition-all"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Room Modal */}
      <AddRoomModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        roomTypes={roomTypes}
        onSuccess={() => {
          setMessage('Room created successfully.');
          fetchDashboardData();
        }}
      />
    </div>
  );
}