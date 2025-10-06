
import React from 'react';
import { ProductCategory } from '../types';
import { TagIcon, PhotoIcon } from '@heroicons/react/24/outline'; // Added PhotoIcon for generic fallback

interface CategoryShowcaseItemProps {
  category: ProductCategory;
  productImageUrl?: string; // Changed from imageUrl to productImageUrl for clarity
  onClick: () => void;
  isActive?: boolean;
}

const CategoryShowcaseItem: React.FC<CategoryShowcaseItemProps> = ({ category, productImageUrl, onClick, isActive }) => {
  return (
    <button
      onClick={onClick}
      className={`relative aspect-[4/3] sm:aspect-[3/2] rounded-lg overflow-hidden group shadow-md hover:shadow-lg focus:outline-none transition-all duration-300 transform hover:scale-105 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 ${isActive ? 'ring-2 ring-purple-600 ring-offset-2 scale-105' : 'ring-1 ring-gray-200'}`}
      aria-label={`Shop ${category} category`}
      aria-pressed={isActive}
    >
      {productImageUrl ? (
        <img src={productImageUrl} alt={category} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" />
      ) : (
        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
          {/* Use a more generic icon if no product image is available */}
          <PhotoIcon className="h-1/3 w-1/3 text-gray-400" />
        </div>
      )}
      <div className={`absolute inset-0 bg-black bg-opacity-30 group-hover:bg-opacity-40 transition-opacity duration-300 ${isActive ? 'bg-opacity-40' : 'bg-opacity-20'}`}></div>
      <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-3 bg-gradient-to-t from-black/70 via-black/50 to-transparent">
        <h3 className={`text-sm sm:text-base font-semibold text-white text-center truncate ${isActive ? 'underline decoration-purple-400 underline-offset-2' : ''}`}>
          {category}
        </h3>
      </div>
       {isActive && (
        <div className="absolute top-2 right-2 bg-purple-600 text-white rounded-full p-1.5 shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
            </svg>
        </div>
      )}
    </button>
  );
};

export default CategoryShowcaseItem;
