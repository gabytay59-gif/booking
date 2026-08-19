// src/components/Auth.jsx
import React, { useState, useEffect } from 'react';
import { authService } from '../services/authService';

export default function Auth({ isOpen, onClose, onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Animation states for smooth pop-in / pop-out
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowModal(true);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCloseAnimation = () => {
    setShowModal(false);
    setTimeout(() => {
      if (onClose) onClose();
    }, 300); // Matches the transition duration below
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let data;
      if (isRegister) {
        data = await authService.register(formData);
      } else {
        data = await authService.login({
          email: formData.email,
          password: formData.password,
        });
      }
      if (onLoginSuccess) onLoginSuccess(data?.user || data);
      handleCloseAnimation();
    } catch (err) {
      setError(err.response?.data?.error || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '1rem',
        opacity: showModal ? 1 : 0,
        transition: 'opacity 0.3s ease-in-out',
      }}
    >
      <div 
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          maxWidth: '750px',
          width: '100%',
          overflow: 'hidden',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          display: 'flex',
          flexDirection: 'row',
          position: 'relative',
          transform: showModal ? 'scale(1) translateY(0)' : 'scale(0.95) translateY(10px)',
          opacity: showModal ? 1 : 0,
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="flex flex-col md:flex-row"
      >
        
        {/* Close Button */}
        <button
          type="button"
          onClick={handleCloseAnimation}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            zIndex: 30,
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: '#f1f5f9',
            border: 'none',
            color: '#475569',
            fontSize: '18px',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background-color 0.2s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e2e8f0'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
        >
          &times;
        </button>

        {/* Left Side: Image & Branding Panel */}
        <div 
          className="hidden md:flex"
          style={{
            flex: '1',
            backgroundImage: `url('https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            padding: '2rem',
            flexDirection: 'column',
            justifyContent: 'space-between',
            color: '#ffffff',
            position: 'relative',
          }}
        >
          {/* Dark Overlay */}
          <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.5)' }}></div>

          <div style={{ position: 'relative', zIndex: 10, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
              R
            </div>
            <span style={{ fontWeight: 'bold', fontSize: '18px' }}>StayParadise</span>
          </div>

          <div style={{ position: 'relative', zIndex: 10 }}>
            <h3 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '8px' }}>
              {isRegister ? 'Start Your Journey With Us' : 'Welcome Back to Paradise'}
            </h3>
            <p style={{ fontSize: '12px', color: '#e2e8f0', lineHeight: '1.5' }}>
              Immerse yourself in breathtaking views, peaceful surroundings, and premium comfort designed for your ultimate relaxation.
            </p>
          </div>

          <div style={{ position: 'relative', zIndex: 10, fontSize: '10px', color: '#cbd5e1' }}>
            &copy; {new Date().getFullYear()} StayParadise Resorts
          </div>
        </div>

        {/* Right Side: Form Panel */}
        <div style={{ flex: '1', padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ width: '100%' }}>
            
            {/* Toggle Tabs */}
            <div style={{ display: 'flex', backgroundColor: '#f1f5f9', padding: '4px', borderRadius: '12px', marginBottom: '24px' }}>
              <button
                type="button"
                onClick={() => { setIsRegister(false); setError(''); }}
                style={{
                  flex: 1,
                  padding: '8px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: !isRegister ? '#ffffff' : 'transparent',
                  color: !isRegister ? '#0f172a' : '#64748b',
                  boxShadow: !isRegister ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setIsRegister(true); setError(''); }}
                style={{
                  flex: 1,
                  padding: '8px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: isRegister ? '#ffffff' : 'transparent',
                  color: isRegister ? '#0f172a' : '#64748b',
                  boxShadow: isRegister ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                Register
              </button>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#0f172a', margin: 0 }}>
                {isRegister ? 'Create an Account' : 'Sign In'}
              </h2>
              <p style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                {isRegister ? 'Fill in your information to get started.' : 'Enter your details to access your bookings.'}
              </p>
            </div>

            {/* Error Banner */}
            {error && (
              <div style={{ marginBottom: '16px', padding: '12px', fontSize: '12px', color: '#991b1b', backgroundColor: '#fef2f2', borderRadius: '12px', border: '1px solid #fecaca' }}>
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12px' }}>
              {isRegister && (
                <div>
                  <label style={{ display: 'block', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>Full Name</label>
                  <input
                    type="text"
                    name="full_name"
                    placeholder="Gabriel Marzon"
                    value={formData.full_name}
                    onChange={handleChange}
                    required={isRegister}
                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '12px', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>Email</label>
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '12px', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '12px', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  marginTop: '8px',
                  padding: '12px',
                  backgroundColor: '#4f46e5',
                  color: '#ffffff',
                  fontWeight: 'bold',
                  borderRadius: '10px',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  opacity: loading ? 0.5 : 1,
                  transition: 'background-color 0.2s',
                }}
              >
                {loading ? 'Processing...' : isRegister ? 'Register' : 'Login'}
              </button>
            </form>

          </div>
        </div>

      </div>
    </div>
  );
}