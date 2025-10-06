
import React, { useState, useEffect, useMemo } from 'react';
import { Product, StoreConfig, ProductCategory } from '../types';
import { FunnelIcon, XMarkIcon, BuildingStorefrontIcon, TagIcon } from '@heroicons/react/24/outline';

export interface FilterState {
  selectedCategories: ProductCategory[];
  selectedStoreId: string;
  // Future filters like price range can be added here
}

interface FilterPaneProps {
  allProducts: Product[];
  stores: StoreConfig[];
  currentFilters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  onClearAllFilters: () => void;
  isMobileView?: boolean;
  onMobileClose?: () => void;
}

const FilterPane: React.FC<FilterPaneProps> = ({ 
  allProducts, 
  stores, 
  currentFilters, 
  onFilterChange,
  onClearAllFilters,
  isMobileView,
  onMobileClose
}) => {
  const [internalFilters, setInternalFilters] = useState<FilterState>(currentFilters);

  useEffect(() => {
    setInternalFilters(currentFilters);
  }, [currentFilters]);

  const availableCategories = useMemo(() => {
    const categories = new Set<ProductCategory>();
    allProducts.forEach(product => categories.add(product.category));
    return Array.from(categories).sort();
  }, [allProducts]);

  const handleCategoryChange = (category: ProductCategory) => {
    const newSelectedCategories = internalFilters.selectedCategories.includes(category)
      ? internalFilters.selectedCategories.filter(c => c !== category)
      : [...internalFilters.selectedCategories, category];
    setInternalFilters(prev => ({ ...prev, selectedCategories: newSelectedCategories }));
  };

  const handleStoreChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setInternalFilters(prev => ({ ...prev, selectedStoreId: event.target.value }));
  };

  const handleApplyFilters = () => {
    onFilterChange(internalFilters);
    if (isMobileView && onMobileClose) {
      onMobileClose(); // Close modal on apply for mobile
    }
  };
  
  const handleClearLocalFilters = () => {
    setInternalFilters({ selectedCategories: [], selectedStoreId: ''});
    onClearAllFilters(); 
     if (isMobileView && onMobileClose) {
      onMobileClose(); // Close modal on clear for mobile
    }
  };

  return (
    <aside className="bg-white p-4 rounded-lg shadow-md h-full overflow-y-auto flex flex-col">
      {isMobileView && (
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">Filters</h2>
          <button onClick={onMobileClose} aria-label="Close filters" className="-mr-2 p-2 text-gray-400 hover:text-gray-500">
              <XMarkIcon className="h-6 w-6"/>
          </button>
        </div>
      )}
      
      <div className="flex-grow">
        {!isMobileView && (
            <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
                <FunnelIcon className="h-5 w-5 mr-2 text-purple-600" />
                Filter Products
            </h3>
        )}

        {/* Store Filter */}
        <div className="mb-6">
          <label htmlFor="store-filter" className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
            <BuildingStorefrontIcon className="h-4 w-4 mr-1 text-gray-500" /> Store
          </label>
          <select
            id="store-filter"
            value={internalFilters.selectedStoreId}
            onChange={handleStoreChange}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm rounded-md shadow-sm"
          >
            <option value="">All Stores</option>
            {stores.map(store => (
              <option key={store.id} value={store.id}>{store.name}</option>
            ))}
          </select>
        </div>

        {/* Category Filter */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
            <TagIcon className="h-4 w-4 mr-1 text-gray-500" /> Categories
          </label>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-gray-100">
            {availableCategories.map(category => (
              <div key={category} className="flex items-center">
                <input
                  id={`category-${category}-${isMobileView ? 'mobile' : 'desktop'}`} // Ensure unique IDs if pane rendered twice (not the case here but good practice)
                  type="checkbox"
                  checked={internalFilters.selectedCategories.includes(category)}
                  onChange={() => handleCategoryChange(category)}
                  className="h-4 w-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                />
                <label htmlFor={`category-${category}-${isMobileView ? 'mobile' : 'desktop'}`} className="ml-2 text-sm text-gray-600 hover:text-gray-800 cursor-pointer select-none">
                  {category} ({allProducts.filter(p => p.category === category).length})
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Apply and Clear Buttons */}
      <div className="mt-auto pt-4 border-t border-gray-200 space-y-2"> {/* mt-auto pushes to bottom */}
        <button
          onClick={handleApplyFilters}
          className="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors text-sm font-medium"
        >
          Apply Filters
        </button>
        <button
          onClick={handleClearLocalFilters}
          className="w-full text-sm text-gray-600 py-2 px-4 rounded-md hover:bg-gray-100 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-purple-500 transition-colors"
        >
          Clear All Filters
        </button>
      </div>
    </aside>
  );
};

export default FilterPane;
