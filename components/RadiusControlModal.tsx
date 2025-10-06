import React, { useState, useEffect, useMemo } from 'react';
import { XMarkIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { ALL_US_RADIUS_VALUE, DEFAULT_LOCATION } from '../constants'; 
import { useLocationContext } from '../contexts/LocationContext';

interface RadiusControlModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRadius: number;
  onApplyRadius: (newRadius: number) => void;
}

const MIN_SLIDER_RADIUS = 5;
const MAX_SLIDER_RADIUS = 500;
const ALL_US_SLIDER_REPRESENTATION = MAX_SLIDER_RADIUS + 50;

const RadiusControlModal: React.FC<Omit<RadiusControlModalProps, 'userLocationAvailable'>> = ({
  isOpen,
  onClose,
  currentRadius,
  onApplyRadius,
}) => {
  const { userLocation, enteredZipCode, handleZipSubmit } = useLocationContext(); 
  const [selectedSliderValue, setSelectedSliderValue] = useState<number>(currentRadius === ALL_US_RADIUS_VALUE ? ALL_US_SLIDER_REPRESENTATION : Math.max(MIN_SLIDER_RADIUS, Math.min(MAX_SLIDER_RADIUS, currentRadius)));
  const [modalZipInput, setModalZipInput] = useState<string>('');
  const [zipInputError, setZipInputError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedSliderValue(currentRadius === ALL_US_RADIUS_VALUE ? ALL_US_SLIDER_REPRESENTATION : Math.max(MIN_SLIDER_RADIUS, Math.min(MAX_SLIDER_RADIUS, currentRadius)));
    if (isOpen) { // Reset local zip input when modal opens
        setModalZipInput('');
        setZipInputError(null);
    }
  }, [currentRadius, isOpen]);

  const displayRadius = useMemo(() => {
    if (selectedSliderValue >= ALL_US_SLIDER_REPRESENTATION) return 'All US';
    return `${selectedSliderValue} miles`;
  }, [selectedSliderValue]);

  const handleApply = () => {
    const radiusToApply = selectedSliderValue >= ALL_US_SLIDER_REPRESENTATION ? ALL_US_RADIUS_VALUE : selectedSliderValue;
    onApplyRadius(radiusToApply);
    onClose();
  };
  
  const handleShopAllUS = () => {
    onApplyRadius(ALL_US_RADIUS_VALUE);
    onClose();
  };

  const handleModalZipSubmit = () => {
    if (!/^\d{5}(-\d{4})?$/.test(modalZipInput)) {
        setZipInputError('Please enter a valid 5-digit ZIP code (e.g., 90210).');
        return;
    }
    setZipInputError(null);
    handleZipSubmit(modalZipInput); // This will update context, causing re-render
    setModalZipInput(''); // Clear input after submission
    // No need to onClose here, modal stays open for radius adjustment
  };

  const showZipInputInSection = userLocation?.latitude === DEFAULT_LOCATION.latitude &&
                                userLocation?.longitude === DEFAULT_LOCATION.longitude &&
                                !enteredZipCode;


  const userLocationAvailableForMap = !!userLocation && !(userLocation.latitude === DEFAULT_LOCATION.latitude && userLocation.longitude === DEFAULT_LOCATION.longitude && !enteredZipCode);

  const mapSize = 200; 
  const userMarkerSize = 10; 
  
  const radiusCircleSize = useMemo(() => {
    if (selectedSliderValue >= ALL_US_SLIDER_REPRESENTATION || !userLocationAvailableForMap) {
      return mapSize * 1.5; 
    }
    const proportion = (selectedSliderValue - MIN_SLIDER_RADIUS) / (MAX_SLIDER_RADIUS - MIN_SLIDER_RADIUS);
    const minCircleSize = userMarkerSize * 2;
    const maxVisualRadius = mapSize * 0.9; 
    return Math.max(minCircleSize, proportion * (maxVisualRadius - minCircleSize) + minCircleSize);
  }, [selectedSliderValue, userLocationAvailableForMap]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="radius-modal-title">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md transform transition-all">
        <div className="flex justify-between items-center mb-4">
          <h2 id="radius-modal-title" className="text-xl font-semibold text-gray-800">Set Shopping Radius</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            aria-label="Close"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {userLocation && userLocation.latitude === DEFAULT_LOCATION.latitude && userLocation.longitude === DEFAULT_LOCATION.longitude && (
            <div className="mb-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700 text-sm rounded">
                {enteredZipCode 
                    ? `Radius is based on an approximate central US location (simulated for ZIP: ${enteredZipCode}).`
                    : "Your precise location isn't available. Radius is based on a default central US location."
                }
            </div>
        )}

        {showZipInputInSection && (
            <div className="mb-4 p-3 bg-blue-50 border-l-4 border-blue-400 rounded-md">
                <p className="text-sm text-blue-700 mb-2">
                    Precise location unavailable. To refine your radius search, enter your ZIP code.
                </p>
                <div className="flex items-start space-x-2">
                    <input 
                        type="text"
                        value={modalZipInput}
                        onChange={(e) => setModalZipInput(e.target.value)}
                        placeholder="Enter 5-digit ZIP"
                        className={`block w-full px-3 py-2 border ${zipInputError ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm`}
                        aria-label="Enter ZIP code for radius search"
                    />
                    <button 
                        onClick={handleModalZipSubmit}
                        className="px-3 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 text-sm font-medium disabled:bg-gray-300"
                        disabled={!modalZipInput.trim()}
                    >
                        Use ZIP
                    </button>
                </div>
                {zipInputError && <p className="text-xs text-red-600 mt-1">{zipInputError}</p>}
            </div>
        )}


        <div className="my-6">
            <p className="text-sm text-gray-600 mb-2 text-center">Visual Radius Preview:</p>
            <div 
                className="relative w-full h-48 sm:h-56 bg-blue-100 rounded-md overflow-hidden border border-blue-300 flex items-center justify-center"
                style={{ height: `${mapSize}px`}}
                aria-label="Map preview showing selected shopping radius"
            >
                {userLocationAvailableForMap && (
                     <div 
                        className="absolute bg-red-500 rounded-full shadow-md"
                        style={{ 
                            width: `${userMarkerSize}px`, 
                            height: `${userMarkerSize}px`,
                            top: `calc(50% - ${userMarkerSize/2}px)`,
                            left: `calc(50% - ${userMarkerSize/2}px)`,
                         }}
                        role="img"
                        aria-label="Your approximate location"
                    ></div>
                )}
                <div 
                    className="absolute rounded-full border-2 border-blue-500 bg-blue-400 bg-opacity-30"
                    style={{
                        width: `${radiusCircleSize}px`,
                        height: `${radiusCircleSize}px`,
                        top: `calc(50% - ${radiusCircleSize/2}px)`,
                        left: `calc(50% - ${radiusCircleSize/2}px)`,
                        boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)',
                        transition: 'width 0.3s ease, height 0.3s ease',
                    }}
                    aria-label={`Shopping radius visualization: ${displayRadius}`}
                ></div>
                {!userLocationAvailableForMap && <MapPinIcon className="h-10 w-10 text-blue-500 opacity-70" title={enteredZipCode ? `Approx. for ZIP: ${enteredZipCode}` : "Default location used"}/>}
            </div>
        </div>


        <div className="mb-6">
          <label htmlFor="radius-slider" className="block text-sm font-medium text-gray-700 mb-1">
            Shopping Radius: <span className="font-semibold text-purple-600">{displayRadius}</span>
          </label>
          <input
            type="range"
            id="radius-slider"
            min={MIN_SLIDER_RADIUS}
            max={ALL_US_SLIDER_REPRESENTATION}
            step="5"
            value={selectedSliderValue}
            onChange={(e) => setSelectedSliderValue(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
            aria-valuetext={displayRadius}
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>{MIN_SLIDER_RADIUS} mi</span>
            <span>{MAX_SLIDER_RADIUS} mi</span>
            <span>All US</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3">
          <button
            onClick={handleShopAllUS}
            className="w-full sm:w-auto px-4 py-2 border border-purple-600 text-purple-600 rounded-md hover:bg-purple-50 transition-colors text-sm font-medium"
          >
            Shop All US
          </button>
          <button
            onClick={handleApply}
            className="w-full sm:w-auto px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors text-sm font-medium"
          >
            Apply Radius
          </button>
        </div>
      </div>
    </div>
  );
};

export default RadiusControlModal;