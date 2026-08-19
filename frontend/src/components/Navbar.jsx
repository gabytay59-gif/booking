// frontend/src/components/Navbar.jsx
import React from 'react';

export default function Navbar({ activeTab, setActiveTab, user, onLogout }) {
  // Case-insensitive role check
  const isAdmin = user?.role?.toLowerCase().trim() === 'admin';

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo / Title */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('rooms')}>
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
              R
            </div>
            <span className="font-bold text-slate-900 text-lg tracking-tight">
              Room Booking
            </span>
          </div>

          {/* Centered Navigation Tabs */}
          <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('rooms')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all duration-150 cursor-pointer ${
                activeTab === 'rooms'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Browse Rooms
            </button>
            
            {/* My Reservations Tab (Only visible to non-admin users) */}
            {!isAdmin && (
              <button
                onClick={() => setActiveTab('myBookings')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all duration-150 cursor-pointer ${
                  activeTab === 'myBookings'
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                My Reservations
              </button>
            )}

            {/* Admin Dashboard Tab (Only visible to admins) */}
            {isAdmin && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all duration-150 cursor-pointer ${
                  activeTab === 'admin'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-indigo-600 hover:bg-indigo-50 font-bold'
                }`}
              >
                Admin Dashboard
              </button>
            )}
          </div>

          {/* User Profile & Logout */}
          <div className="flex items-center gap-4">
            {user && (
              <span className="text-xs text-slate-500 hidden sm:inline-block">
                Welcome, <strong className="text-slate-800">{user.full_name || user.name || user.email}</strong>
              </span>
            )}
            <button
              onClick={onLogout}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-all duration-150 cursor-pointer"
            >
              Logout
            </button>
          </div>

        </div>
      </div>
    </nav>
  );
}