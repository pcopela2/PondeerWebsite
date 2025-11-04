'use client';

import { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface ZipCodePromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onZipSubmit: (zip: string) => Promise<void>;
  onShopAllUS: () => void;
  initialError?: string | null;
}

export default function ZipCodePromptModal({
  isOpen,
  onClose,
  onZipSubmit,
  onShopAllUS,
  initialError
}: ZipCodePromptModalProps) {
  const [zip, setZip] = useState('');
  const [error, setError] = useState<string | null>(initialError || null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const zipPattern = /^\d{5}(-\d{4})?$/;
    if (!zipPattern.test(zip)) {
      setError('Please enter a valid ZIP code');
      return;
    }
    await onZipSubmit(zip);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Choose your location</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <p className="text-sm text-gray-600 mb-4">
          Delivery options and product availability may vary by location.
        </p>

        <form onSubmit={handleSubmit} className="mb-4">
          <input
            type="text"
            value={zip}
            onChange={(e) => {
              setZip(e.target.value);
              setError(null);
            }}
            placeholder="Enter ZIP code"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
          />
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
          <button
            type="submit"
            className="w-full mt-3 bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 transition-colors"
          >
            Apply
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
