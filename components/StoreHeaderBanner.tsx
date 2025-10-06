
import React from 'react';
import { StoreConfig } from '../types';
import { BuildingStorefrontIcon } from '@heroicons/react/24/outline';

interface StoreHeaderBannerProps {
  store: StoreConfig;
}

const StoreHeaderBanner: React.FC<StoreHeaderBannerProps> = ({ store }) => {
  return (
    <div className="mb-8 py-6 md:py-8 bg-gradient-to-r from-purple-50 via-pink-50 to-orange-50 rounded-lg shadow-md overflow-hidden">
      <div className="container mx-auto px-4 text-center">
        {store.storeImageUrl ? (
          <img
            src={store.storeImageUrl}
            alt={`${store.name} banner`}
            className="w-full max-w-3xl max-h-60 md:max-h-72 object-cover rounded-md mx-auto mb-4 md:mb-6 shadow-lg"
          />
        ) : (
          <div className="w-full max-w-3xl h-48 md:h-60 bg-gray-200 flex items-center justify-center rounded-md mx-auto mb-4 md:mb-6 shadow-lg">
            <BuildingStorefrontIcon className="h-16 w-16 text-gray-400" />
          </div>
        )}
        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
          {store.name}
        </h1>
        {store.storeDescription && (
          <p className="text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
            {store.storeDescription}
          </p>
        )}
      </div>
    </div>
  );
};

export default StoreHeaderBanner;