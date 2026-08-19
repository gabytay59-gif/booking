// src/App.jsx
import React, { useState, useEffect } from 'react';
import Auth from './components/Auth';
import RoomList from './components/RoomList';
import MyBookings from './components/MyBookings';
import AdminDashboard from './components/AdminDashboard';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import { authService } from './services/authService';

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('rooms');
  const [isAuthOpen, setIsAuthOpen] = useState(false); // Controls the popup modal

  useEffect(() => {
    const savedUser = authService.getCurrentUser();
    if (savedUser) {
      setUser(savedUser);
    }
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setIsAuthOpen(false); // Close the modal upon successful login/register
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setActiveTab('rooms');
  };

  const isAdmin = user?.role?.toLowerCase().trim() === 'admin';

  // 1. If user is NOT logged in, display the Landing Page and the Auth Modal
  if (!user) {
    return (
      <>
        <LandingPage 
          onBookNow={() => setIsAuthOpen(true)} // Opens the auth popup modal
        />
        <Auth 
          isOpen={isAuthOpen} 
          onClose={() => setIsAuthOpen(false)} 
          onLoginSuccess={handleLoginSuccess} 
        />
      </>
    );
  }

  // 2. If user IS logged in, render the main dashboard application
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main className="py-6">
        {activeTab === 'rooms' ? (
          <RoomList user={user} />
        ) : activeTab === 'myBookings' || activeTab === 'bookings' ? (
          <MyBookings />
        ) : activeTab === 'admin' && isAdmin ? (
          <AdminDashboard />
        ) : (
          <RoomList user={user} />
        )}
      </main>
    </div>
  );
}