// frontend/src/components/LandingPage.jsx
import React, { useEffect, useState } from 'react';
import { publicService } from '../services/publicService';

const LandingPage = ({ onBookNow }) => {
  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const data = await publicService.getPublicRoomTypes();
        setRoomTypes(data || []);
      } catch (err) {
        console.error('Failed to fetch rooms for landing page:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  const handleBookNowClick = () => {
    const isLoggedIn = !!localStorage.getItem('token');
    if (!isLoggedIn) {
      onBookNow(); 
    } else {
      window.location.reload(); 
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Navigation Bar */}
      <header className="bg-white/85 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-md shadow-indigo-200">
              R
            </div>
            <h1 className="font-black text-slate-900 text-xl tracking-tight">StayParadise</h1>
          </div>
          <button
            onClick={handleBookNowClick}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-semibold shadow-sm transition-all text-sm cursor-pointer"
          >
            Log In / Sign Up
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-slate-900 text-white py-32 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-black/50 z-10"></div>
        <div 
          className="absolute inset-0 bg-cover bg-center filter brightness-75 scale-105"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1920&q=80')` }}
        ></div>
        
        <div className="relative z-20 max-w-3xl mx-auto">
          <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full inline-block mb-6">
            Welcome to Paradise
          </span>
          <h2 className="text-4xl md:text-6xl font-black mb-6 leading-tight tracking-tight">
            Your Ultimate Nature & Coastal Getaway Awaits
          </h2>
          <p className="text-lg md:text-xl text-slate-300 mb-10 font-light leading-relaxed">
            Immerse yourself in breathtaking views, peaceful surroundings, and premium comfort designed for your relaxation.
          </p>
          <button
            onClick={handleBookNowClick}
            className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-9 py-4 rounded-2xl text-lg shadow-xl shadow-emerald-900/20 transition-all transform hover:-translate-y-1 cursor-pointer"
          >
            Book Your Stay Now
          </button>
        </div>
      </section>

      {/* Showcase Section with Balanced 3-Column Width */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex-grow w-full">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h3 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight mb-4">
            Explore Our Rooms & Views
          </h3>
          <p className="text-slate-600 text-base">
            Hover over any image to explore room atmospheres and pricing. Click anywhere to begin your booking journey.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20 text-slate-400 font-medium text-lg">Loading available rooms...</div>
        ) : roomTypes.length === 0 ? (
          <div className="text-center py-20 text-slate-400 font-medium text-lg">No rooms currently listed. Check back soon!</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {roomTypes.map((room) => {
              const roomImage = room.image_url || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80';
              const roomPrice = Number(room.base_price_per_night || 0).toFixed(0);

              return (
                <div 
                  key={room.id} 
                  onClick={handleBookNowClick}
                  className="group relative h-[420px] rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 cursor-pointer bg-slate-200"
                >
                  {/* Background Image with Smooth Zoom */}
                  <img 
                    src={roomImage} 
                    alt={room.name} 
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  />

                  {/* Sleek Dark Gradient Overlay on Hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-7 text-white">
                    <div className="transform translate-y-6 group-hover:translate-y-0 transition-transform duration-500">
                      <div className="flex justify-between items-end mb-2">
                        <h4 className="text-2xl font-black tracking-tight">{room.name}</h4>
                        <span className="text-xl font-black text-emerald-400">
                          ${roomPrice}<span className="text-xs font-normal text-slate-300">/night</span>
                        </span>
                      </div>
                      <p className="text-slate-300 text-xs line-clamp-3 leading-relaxed font-light mb-4">
                        {room.description || 'Immerse yourself in breathtaking views and ultimate comfort.'}
                      </p>
                      <div className="flex items-center justify-between border-t border-slate-800 pt-3">
                        <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                          Up to {room.capacity || 2} Guests
                        </span>
                        <span className="text-xs font-bold text-emerald-400 group-hover:translate-x-1 transition-transform">
                          Book Now &rarr;
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-10 px-6 text-center border-t border-slate-800">
        <p className="text-sm text-slate-400">&copy; {new Date().getFullYear()} StayParadise. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;