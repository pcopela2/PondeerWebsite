import React, { useState } from 'react';
import { XMarkIcon, MapPinIcon } from '@heroicons/react/24/outline';

interface ZipCodePromptModalProps {
  isOpen: boolean;
  onClose: () => void; // Corresponds to handleZipModalCloseWithoutChoice
  onZipSubmit: (zip: string) => void;
  onShopAllUS: () => void;
  initialError: string | null;
}

const ZipCodePromptModal: React.FC<ZipCodePromptModalProps> = ({
  isOpen,
  onClose,
  onZipSubmit,
  onShopAllUS,
  initialError
}) => {
  const [zip, setZip] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  const handleSubmitZip = () => {
    if (!/^\d{5}(-\d{4})?$/.test(zip)) {
      setInputError('Please enter a valid 5-digit ZIP code (e.g., 90210).');
      return;
    }
    setInputError(null);
    onZipSubmit(zip);
  };

  const handleShopAll = () => {
    setInputError(null);
    onShopAllUS();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[60] p-4" role="dialog" aria-modal="true" aria-labelledby="zip-modal-title">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg transform transition-all">
        <div className="flex justify-between items-center mb-4">
          <h2 id="zip-modal-title" className="text-xl font-semibold text-gray-800 flex items-center">
            <MapPinIcon className="h-6 w-6 mr-2 text-purple-600" />
            Help Us Find Local Products
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            aria-label="Close"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <p className="text-sm text-gray-600 mb-2">
          {initialError || "We couldn't automatically determine your location."}
        </p>
        <p className="text-sm text-gray-600 mb-4">
          To show you products from stores nearby, please enter your ZIP code. Alternatively, you can browse products from all over the US.
        </p>
        
        {inputError && (
            <p className="text-sm text-red-600 mb-3">{inputError}</p>
        )}

        <div className="mb-4">
          <label htmlFor="zip-code-input" className="block text-sm font-medium text-gray-700">
            Enter your ZIP Code (e.g., 90210)
          </label>
          <input
            type="text"
            id="zip-code-input"
            value={zip}
            onChange={(e) => setZip(e.target.value)}
            placeholder="Your 5-digit ZIP Code"
            className={`mt-1 block w-full px-3 py-2 border ${inputError ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm`}
            aria-describedby="zip-input-error"
          />
           {inputError && <p id="zip-input-error" className="text-xs text-red-500 mt-1">{inputError}</p>}
        </div>
        
        <p className="text-xs text-gray-500 mb-6">
            Providing your ZIP code helps us find relevant products. We use a default central US location for ZIP-based searches in this demo.
        </p>

        <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3">
          <button
            onClick={handleShopAll}
            className="w-full sm:w-auto px-4 py-2 border border-purple-600 text-purple-600 rounded-md hover:bg-purple-50 transition-colors text-sm font-medium"
          >
            Shop All US Instead
          </button>
          <button
            onClick={handleSubmitZip}
            disabled={!zip.trim()}
            className="w-full sm:w-auto px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors text-sm font-medium disabled:bg-gray-300"
          >
            Use ZIP Code
          </button>
        </div>
      </div>
    </div>
  );
};

export default ZipCodePromptModal;