'use client';

import { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { ALL_US_RADIUS_VALUE } from '@/constants';

interface RadiusControlModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRadius: number;
  onApplyRadius: (radius: number) => void;
}

export default function RadiusControlModal({
  isOpen,
  onClose,
  currentRadius,
  onApplyRadius
}: RadiusControlModalProps) {
  const [radius, setRadius] = useState(currentRadius);

  if (!isOpen) return null;

  const handleApply = () => {
    onApplyRadius(radius);
    onClose();
  };

  const radiusOptions = [10, 25, 50, 100, 250, ALL_US_RADIUS_VALUE];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Set Shopping Radius</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-2 mb-4">
          {radiusOptions.map((option) => (
            <button
              key={option}
              onClick={() => setRadius(option)}
              className={`w-full text-left px-4 py-3 rounded-md border transition-colors ${
                radius === option
                  ? 'border-purple-600 bg-purple-50 text-purple-700'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              {option === ALL_US_RADIUS_VALUE ? 'All United States' : `${option} miles`}
            </button>
          ))}
        </div>

        <button
          onClick={handleApply}
          className="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 transition-colors"
        >
          Apply
        </button>
      </div>
    </div>
  );
}
