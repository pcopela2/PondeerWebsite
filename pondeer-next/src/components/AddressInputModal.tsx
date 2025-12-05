'use client';

import { useState } from 'react';
import { XMarkIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { useLocationContext } from '@/contexts/LocationContext';
import MapComponent from './MapComponent';

interface AddressInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddressSubmit: (address: string) => Promise<void>;
  onShopAllUS: () => void;
  initialError?: string | null;
}

export default function AddressInputModal({
  isOpen,
  onClose,
  onAddressSubmit,
  onShopAllUS,
  initialError
}: AddressInputModalProps) {
  const [address, setAddress] = useState('');
  const [error, setError] = useState<string | null>(initialError || null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { userLocation, enteredAddress } = useLocationContext();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.trim()) {
      setError('Please enter an address');
      return;
    }

    setIsSubmitting(true);
    try {
      await onAddressSubmit(address.trim());
      setAddress(''); // Clear on success
      setError(null);
    } catch (error) {
      // Error is handled by the context, no need to set it here
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setAddress('');
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Enter your address</h2>
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <p className="text-sm text-gray-600 mb-4">
          Enter your full address to find stores nearby and see shipping options.
        </p>

        {userLocation && enteredAddress && (
          <div className="mb-4">
            <MapComponent
              center={{ lat: userLocation.latitude, lng: userLocation.longitude }}
              radius={25} // Default radius for display
              showRadiusCircle={true}
              className="w-full h-32 mb-3"
            />
            <div className="text-xs text-green-700 bg-green-50 p-2 rounded">
              ✓ Location found: {enteredAddress}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mb-4">
          <div className="relative">
            <MapPinIcon className="h-5 w-5 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                setError(null);
              }}
              placeholder="123 Main St, City, State, ZIP"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              disabled={isSubmitting}
            />
          </div>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          <button
            type="submit"
            disabled={isSubmitting || !address.trim()}
            className="w-full mt-3 bg-purple-600 text-white py-3 px-4 rounded-md hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Finding location...' : 'Find stores nearby'}
          </button>
        </form>

        <div className="text-center">
          <button
            onClick={onShopAllUS}
            className="text-purple-600 hover:text-purple-800 text-sm font-medium"
          >
            Or ship to all US
          </button>
        </div>
      </div>
    </div>
  );
}
