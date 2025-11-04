'use client';

import { useState, useEffect } from 'react';
import ProductCard from '@/components/ProductCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import FilterPane, { FilterState } from '@/components/FilterPane';
import { FunnelIcon } from '@heroicons/react/24/outline';

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [stores, setStores] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFilterPaneOpen, setIsFilterPaneOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    selectedCategories: [],
    selectedStoreId: '',
  });

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('/api/search?limit=100');
        if (res.ok) {
          const data = await res.json();
          setProducts(data.data.results || []);
        }
      } catch (error) {
        console.error('Failed to load products:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);
  
  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
  };

  const clearFilters = () => {
    setFilters({ selectedCategories: [], selectedStoreId: '' });
  };

  const filteredProducts = products.filter((product: any) => {
    if (filters.selectedStoreId && product.storeId !== filters.selectedStoreId) return false;
    if (filters.selectedCategories.length > 0 && !filters.selectedCategories.includes(product.category)) return false;
    return true;
  });

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="flex flex-col lg:flex-row gap-x-8 gap-y-8">
      {isFilterPaneOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" aria-hidden="true" onClick={() => setIsFilterPaneOpen(false)}></div>
          <div className="relative flex w-full max-w-xs h-full bg-white shadow-xl">
            <FilterPane
              allProducts={products}
                stores={stores}
              currentFilters={filters}
                onFilterChange={handleFilterChange}
              onClearAllFilters={clearFilters}
                isMobileView={true}
              onMobileClose={() => setIsFilterPaneOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="hidden lg:block lg:w-64 xl:w-72 lg:sticky lg:top-24 lg:self-start lg:max-h-[calc(100vh-6rem)]">
        <FilterPane
          allProducts={products}
            stores={stores}
          currentFilters={filters}
            onFilterChange={handleFilterChange}
          onClearAllFilters={clearFilters}
            isMobileView={false}
        />
      </div>

      <div className="flex-1 space-y-10 min-w-0">
        <div className="flex flex-col sm:flex-row justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2 sm:mb-0">Shop Products</h1>
          <button
            onClick={() => setIsFilterPaneOpen(true)}
            className="lg:hidden flex items-center bg-purple-600 text-white px-3 py-1.5 rounded-md hover:bg-purple-700 text-sm"
            aria-label="Open filters"
          >
            <FunnelIcon className="h-5 w-5 mr-2" /> Filters
          </button>
        </div>

        {filteredProducts.length === 0 ? (
            <div className="text-center py-10 bg-gray-50 rounded-lg">
            <p className="text-gray-600 text-lg mb-2">No products found</p>
            <p className="text-sm text-gray-500">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
            {filteredProducts.map((product: any) => (
                <ProductCard key={product.id} product={product} variant="compact" />
              ))}
            </div>
          )}
      </div>
    </div>
  );
}
