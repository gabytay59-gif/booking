// frontend/src/components/AddRoomModal.jsx
import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';

export default function AddRoomModal({ isOpen, onClose, roomTypes = [], onSuccess }) {
  const [selectionMode, setSelectionMode] = useState('dropdown'); // 'dropdown' | 'manual'
  const [selectedTypeId, setSelectedTypeId] = useState('');
  const [manualTypeName, setManualTypeName] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [basePrice, setBasePrice] = useState('100.00');
  const [capacity, setCapacity] = useState('2');
  const [imageUrl, setImageUrl] = useState(''); // Added image URL state
  const [status, setStatus] = useState('available');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Sync selectedTypeId when roomTypes load or modal opens
  useEffect(() => {
    if (roomTypes.length > 0 && !selectedTypeId) {
      setSelectedTypeId(roomTypes[0].id);
    }
  }, [roomTypes, isOpen]);

  // Reset fields on close
  const handleClose = () => {
    setError('');
    setRoomNumber('');
    setManualTypeName('');
    setImageUrl('');
    onClose();
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const payload = {
      room_number: roomNumber,
      status: status,
      ...(selectionMode === 'dropdown'
        ? { room_type_id: selectedTypeId }
        : { 
            new_room_type_name: manualTypeName, 
            base_price_per_night: basePrice, 
            capacity: capacity,
            image_url: imageUrl // Included image_url in the custom room type payload
          })
    };

    try {
      await adminService.createRoom(payload);
      onSuccess();
      handleClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create room.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 transition-opacity duration-300 animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 transform transition-all duration-300 scale-100">
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">Add Physical Room</h3>
          <button 
            type="button" 
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-600 font-bold text-sm transition-colors"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 text-xs text-rose-800 bg-rose-50 rounded-lg border border-rose-200">
            {error}
          </div>
        )}

        {/* Option Toggle */}
        <div className="flex bg-slate-100 p-1 rounded-xl mb-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setSelectionMode('dropdown')}
            className={`flex-1 py-2 rounded-lg transition-all ${
              selectionMode === 'dropdown' ? 'bg-white shadow text-indigo-600' : 'text-slate-600'
            }`}
          >
            Select Existing Type
          </button>
          <button
            type="button"
            onClick={() => setSelectionMode('manual')}
            className={`flex-1 py-2 rounded-lg transition-all ${
              selectionMode === 'manual' ? 'bg-white shadow text-indigo-600' : 'text-slate-600'
            }`}
          >
            Type Custom Name
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Room Type Field Selection */}
          {selectionMode === 'dropdown' ? (
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Room Type</label>
              <select
                value={selectedTypeId}
                onChange={(e) => setSelectedTypeId(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 bg-white text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                {roomTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name} (${Number(type.base_price_per_night || 0).toFixed(2)}/night)
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">New Room Type Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Deluxe Balcony"
                  value={manualTypeName}
                  onChange={(e) => setManualTypeName(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Price / Night ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Capacity</label>
                  <input
                    type="number"
                    required
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              {/* Added Image URL field for Custom Room Type creation */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Image URL</label>
                <input
                  type="url"
                  placeholder="https://example.com/room.jpg"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Physical Room Details */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Room Number</label>
              <input
                type="text"
                required
                placeholder="e.g. 101, 203"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 bg-white font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="available">Available</option>
                <option value="maintenance">Maintenance</option>
                <option value="deactivated">Deactivated</option>
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Room'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}