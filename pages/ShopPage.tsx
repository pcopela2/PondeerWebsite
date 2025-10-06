
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useProducts } from '../contexts/ProductContext';
import { useStores } from '../contexts/StoreContext';
import { useLocationContext } from '../contexts/LocationContext';
import { useCart } from '../contexts/CartContext';
import { calculateDistance } from '../utils/geolocation';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import FilterPane, { FilterState } from '../components/FilterPane';
import CategoryShowcaseItem from '../components/CategoryShowcaseItem';
import ProductCarousel from '../components/ProductCarousel';
import { Product, ProductCategory, StoreConfig } from '../types';
import { ALL_US_RADIUS_VALUE, DEFAULT_LOCATION, DEFAULT_SHOPPING_RADIUS_MILES } from '../constants';
import { MapPinIcon, TagIcon, FunnelIcon, XMarkIcon, SparklesIcon, FireIcon, ClockIcon, ArrowUpTrayIcon, LightBulbIcon, CubeIcon, Squares2X2Icon } from '@heroicons/react/24/outline';

const INITIAL_CAROUSEL_ITEMS = 8;
const CAROUSEL_LOAD_BATCH_SIZE = 8;
const MAX_TOTAL_CAROUSEL_ITEMS = 100;
const MAX_CATEGORIES_SHOWCASE = 10;

const ShopPage: React.FC = () => {
  const { products: allProducts, isLoading: productsLoading, error: productsError } = useProducts();
  const { stores } = useStores();
  const {
    userLocation,
    radius,
    isLocating: locationLoading,
    locationError,
    isZipModalOpen,
    enteredZipCode,
    openRadiusModal,
    setShoppingRadius,
  } = useLocationContext();
  const { cartItems } = useCart();

  const [searchParams, setSearchParams] = useSearchParams();
  const initialStoreFilterId = searchParams.get('storeFilterId') || '';

  const [isFilterPaneOpen, setIsFilterPaneOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    selectedCategories: [],
    selectedStoreId: initialStoreFilterId,
  });

  const [newArrivalsCount, setNewArrivalsCount] = useState(INITIAL_CAROUSEL_ITEMS);
  const [popularItemsCount, setPopularItemsCount] = useState(INITIAL_CAROUSEL_ITEMS);
  const [recommendedItemsCount, setRecommendedItemsCount] = useState(INITIAL_CAROUSEL_ITEMS);

  const isLoading = productsLoading || (locationLoading && !userLocation && !enteredZipCode && radius !== ALL_US_RADIUS_VALUE);

  useEffect(() => {
    const storeIdFromUrl = searchParams.get('storeFilterId') || '';
    if (storeIdFromUrl !== filters.selectedStoreId) {
      setFilters(prev => ({ ...prev, selectedStoreId: storeIdFromUrl }));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleFilterChange = useCallback((newFilters: FilterState) => {
    setFilters(newFilters);
    if (newFilters.selectedStoreId) {
      setSearchParams(prev => {
        prev.set('storeFilterId', newFilters.selectedStoreId);
        return prev;
      }, { replace: true });
    } else {
      setSearchParams(prev => {
        prev.delete('storeFilterId');
        return prev;
      }, { replace: true });
    }
  }, [setSearchParams]);
  
  const handleCategoryShowcaseSelect = useCallback((category: ProductCategory) => {
    const newSelectedCategories = filters.selectedCategories.includes(category) 
        ? filters.selectedCategories.filter(c => c !== category)
        : [category]; 
    
    const productGrid = document.getElementById('explore-all-products-grid');
    if (productGrid) {
        productGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    handleFilterChange({ ...filters, selectedCategories: newSelectedCategories });
    setIsFilterPaneOpen(false); 
  }, [filters, handleFilterChange]);


  const clearAllFiltersAndResetLocation = () => {
    setFilters({ selectedCategories: [], selectedStoreId: '' });
    searchParams.delete('storeFilterId');
    setSearchParams(searchParams, { replace: true });
    setShoppingRadius(ALL_US_RADIUS_VALUE); 
  };
  
  const clearFiltersForPane = () => {
    setFilters({ selectedCategories: [], selectedStoreId: '' });
    searchParams.delete('storeFilterId');
    setSearchParams(searchParams, { replace: true });
  }

  const baseFilteredProducts = useMemo(() => {
    if (!allProducts || allProducts.length === 0) return [];
    let productsToDisplay = [...allProducts];

    if (radius !== ALL_US_RADIUS_VALUE && userLocation && productsToDisplay.length > 0 && !filters.selectedStoreId) {
      productsToDisplay = productsToDisplay.filter(product => {
        const store = stores.find(s => s.id === product.storeId);
        if (store && store.latitude && store.longitude) {
          const distance = calculateDistance(userLocation.latitude, userLocation.longitude, store.latitude, store.longitude);
          return distance <= radius;
        }
        return false;
      });
    }
    return productsToDisplay;
  }, [allProducts, radius, userLocation, filters.selectedStoreId, stores]);

  // New Arrivals Logic
  const fullNewArrivals = useMemo(() => {
    return [...baseFilteredProducts].sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime());
  }, [baseFilteredProducts]);
  const newArrivals = useMemo(() => fullNewArrivals.slice(0, newArrivalsCount), [fullNewArrivals, newArrivalsCount]);
  const handleLoadMoreNewArrivals = useCallback(() => {
    if (newArrivalsCount < fullNewArrivals.length && newArrivalsCount < MAX_TOTAL_CAROUSEL_ITEMS) {
      const limit = Math.min(fullNewArrivals.length, MAX_TOTAL_CAROUSEL_ITEMS);
      setNewArrivalsCount(prev => Math.min(limit, prev + CAROUSEL_LOAD_BATCH_SIZE));
    }
  }, [newArrivalsCount, fullNewArrivals.length]);
  const hasMoreNewArrivals = newArrivalsCount < fullNewArrivals.length && newArrivalsCount < MAX_TOTAL_CAROUSEL_ITEMS;

  // Popular Items Logic
  const fullPopularItems = useMemo(() => {
    return [...baseFilteredProducts].sort((a, b) => (b.purchaseCount || 0) - (a.purchaseCount || 0));
  }, [baseFilteredProducts]);
  const popularItems = useMemo(() => fullPopularItems.slice(0, popularItemsCount), [fullPopularItems, popularItemsCount]);
  const handleLoadMorePopularItems = useCallback(() => {
    if (popularItemsCount < fullPopularItems.length && popularItemsCount < MAX_TOTAL_CAROUSEL_ITEMS) {
      const limit = Math.min(fullPopularItems.length, MAX_TOTAL_CAROUSEL_ITEMS);
      setPopularItemsCount(prev => Math.min(limit, prev + CAROUSEL_LOAD_BATCH_SIZE));
    }
  }, [popularItemsCount, fullPopularItems.length]);
  const hasMorePopularItems = popularItemsCount < fullPopularItems.length && popularItemsCount < MAX_TOTAL_CAROUSEL_ITEMS;
  
  // Recommended For You Logic
  const fullRecommendedForYouItems = useMemo(() => {
    // GEMINI_API_VIRTUAL_COMMENT:
    // This is a great place to integrate the Gemini API for personalized recommendations.
    // Example: Pass user's cart items, viewing history (if tracked), and popular products.
    // Ask Gemini to suggest 5-10 diverse products the user might like, explaining why.
    // const prompt = `Based on these cart items: ${JSON.stringify(cartItems)}, 
    //                 and these popular products: ${JSON.stringify(fullPopularItems.slice(0,5))}, 
    //                 suggest up to ${MAX_TOTAL_CAROUSEL_ITEMS} other distinct products from this list: ${JSON.stringify(baseFilteredProducts)}
    //                 that the user might surprisingly enjoy. Return a JSON array of product IDs.`;
    // const geminiResponse = await ai.models.generateContent({ model: 'gemini-2.5-flash-preview-04-17', contents: prompt, config: { responseMimeType: "application/json" } });
    // const recommendedProductIds = JSON.parse(geminiResponse.text);
    // return baseFilteredProducts.filter(p => recommendedProductIds.includes(p.id));

    if (cartItems.length > 0) {
        const cartCategories = new Set(cartItems.map(item => item.category));
        const recommended = baseFilteredProducts.filter(p => cartCategories.has(p.category) && !cartItems.find(ci => ci.id === p.id));
        return recommended.length > 3 ? recommended : fullPopularItems; 
    }
    return fullPopularItems; 
  }, [cartItems, baseFilteredProducts, fullPopularItems]);
  const recommendedForYouItems = useMemo(() => fullRecommendedForYouItems.slice(0, recommendedItemsCount), [fullRecommendedForYouItems, recommendedItemsCount]);
  const handleLoadMoreRecommendedItems = useCallback(() => {
     if (recommendedItemsCount < fullRecommendedForYouItems.length && recommendedItemsCount < MAX_TOTAL_CAROUSEL_ITEMS) {
      const limit = Math.min(fullRecommendedForYouItems.length, MAX_TOTAL_CAROUSEL_ITEMS);
      setRecommendedItemsCount(prev => Math.min(limit, prev + CAROUSEL_LOAD_BATCH_SIZE));
    }
  }, [recommendedItemsCount, fullRecommendedForYouItems.length]);
  const hasMoreRecommendedItems = recommendedItemsCount < fullRecommendedForYouItems.length && recommendedItemsCount < MAX_TOTAL_CAROUSEL_ITEMS;


  const gridProducts = useMemo(() => {
    let productsToDisplay = [...baseFilteredProducts];
    if (filters.selectedStoreId) {
      productsToDisplay = productsToDisplay.filter(product => product.storeId === filters.selectedStoreId);
    }
    if (filters.selectedCategories.length > 0) {
      productsToDisplay = productsToDisplay.filter(product =>
        filters.selectedCategories.includes(product.category)
      );
    }
    return productsToDisplay;
  }, [baseFilteredProducts, filters]);

  const categoryShowcaseData = useMemo(() => {
    const categoryCounts: Record<ProductCategory, number> = {} as Record<ProductCategory, number>;
    allProducts.forEach(product => {
      categoryCounts[product.category] = (categoryCounts[product.category] || 0) + 1;
    });

    const sortedCategories = (Object.keys(categoryCounts) as ProductCategory[]).sort((a, b) => {
      const countDiff = categoryCounts[b] - categoryCounts[a];
      if (countDiff !== 0) return countDiff;
      return a.localeCompare(b);
    }).slice(0, MAX_CATEGORIES_SHOWCASE);
    
    return sortedCategories.map(category => {
      const productsInCategory = allProducts.filter(p => p.category === category);
      let topProductImage = productsInCategory[0]?.imageUrl; 

      if (productsInCategory.length > 0) {
        const sortedByPurchase = [...productsInCategory].sort((a,b) => (b.purchaseCount || 0) - (a.purchaseCount || 0));
        if (sortedByPurchase[0].purchaseCount && sortedByPurchase[0].purchaseCount > 0) {
            topProductImage = sortedByPurchase[0].imageUrl;
        }
      }
      return {
        category,
        productImageUrl: topProductImage
      };
    });
  }, [allProducts]);


  if (isLoading && !isZipModalOpen) return <LoadingSpinner />;
  if (productsError) return <div className="text-center text-red-500 py-10">{productsError}</div>;

  const PillButton: React.FC<{ text: string; onClick?: () => void; icon?: React.ElementType, 'aria-label'?: string, isRemovable?: boolean, onRemove?: () => void }> =
  ({ text, onClick, icon: Icon, isRemovable, onRemove, ...props }) => (
    <div className={`relative inline-flex items-center group`}>
        <button
        onClick={onClick}
        className={`bg-purple-100 text-purple-700 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50 flex items-center space-x-1.5 ${isRemovable ? 'pr-7' : ''}`}
        aria-label={props['aria-label'] || text}
        >
        {Icon && <Icon className="h-4 w-4" />}
        <span>{text}</span>
        </button>
        {isRemovable && onRemove && (
            <button
                onClick={onRemove}
                className="absolute right-0 top-0 bottom-0 px-1.5 text-purple-500 hover:text-purple-700 opacity-70 group-hover:opacity-100"
                aria-label={`Remove ${text} filter`}
            >
                <XMarkIcon className="h-3.5 w-3.5"/>
            </button>
        )}
    </div>
  );

  const getActiveFilterSummary = () => {
    const activeFilterItems = [];
    if (filters.selectedStoreId) {
        const storeName = stores.find(s => s.id === filters.selectedStoreId)?.name || 'Selected Store';
        activeFilterItems.push(
            <PillButton
                key="store"
                text={storeName}
                icon={TagIcon}
                isRemovable
                onRemove={() => handleFilterChange({...filters, selectedStoreId: ''})}
                aria-label={`Remove store filter: ${storeName}`}
            />
        );
    }
    filters.selectedCategories.forEach(cat => {
        activeFilterItems.push(
            <PillButton
                key={cat}
                text={cat}
                icon={TagIcon}
                isRemovable
                onRemove={() => handleFilterChange({...filters, selectedCategories: filters.selectedCategories.filter(c => c !== cat)})}
                aria-label={`Remove category filter: ${cat}`}
            />
        );
    });

    if (activeFilterItems.length === 0 && (radius === ALL_US_RADIUS_VALUE || !userLocation)) return null;

     const locationPills = [];
    if (radius === ALL_US_RADIUS_VALUE) {
      locationPills.push(<PillButton key="all-us" text="All US" onClick={openRadiusModal} icon={MapPinIcon} aria-label="Shopping All US. Click to adjust radius."/>);
    } else if (userLocation) {
      if (userLocation.latitude === DEFAULT_LOCATION.latitude && userLocation.longitude === DEFAULT_LOCATION.longitude && enteredZipCode) {
        locationPills.push(<PillButton key="radius-zip" text={`${radius} mi`} onClick={openRadiusModal} icon={MapPinIcon} aria-label={`Radius: ${radius} miles from ZIP ${enteredZipCode}. Click to adjust.`}/>);
        locationPills.push(<PillButton key="zip" text={`ZIP: ${enteredZipCode}`} onClick={openRadiusModal} icon={TagIcon} aria-label={`Shopping around ZIP code ${enteredZipCode}, click to adjust`}/>);
      } else if (!(userLocation.latitude === DEFAULT_LOCATION.latitude && userLocation.longitude === DEFAULT_LOCATION.longitude)) {
        locationPills.push(<PillButton key="radius-current" text={`${radius} mi (Current)`} onClick={openRadiusModal} icon={MapPinIcon} aria-label={`Radius: ${radius} miles from current location. Click to adjust.`}/>);
      } else {
         locationPills.push(<PillButton key="radius-default" text={`${radius} mi`} onClick={openRadiusModal} icon={MapPinIcon} aria-label={`Radius: ${radius} miles. Click to adjust.`}/>);
      }
    }

    if (activeFilterItems.length === 0 && locationPills.length === 0) return null;

    return (
        <div className="mb-6 p-3 bg-gray-50 rounded-md border border-gray-200">
            <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-gray-700 font-medium">Active Filters:</span>
                {locationPills}
                {activeFilterItems}
                {(activeFilterItems.length > 0 || (locationPills.length > 0 && radius !== ALL_US_RADIUS_VALUE)) && (
                    <button
                        onClick={clearAllFiltersAndResetLocation}
                        className="text-xs text-purple-600 hover:text-purple-800 hover:underline ml-auto"
                    >
                        Clear All & Show All US
                    </button>
                )}
            </div>
        </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-x-8 gap-y-8">
      {/* Mobile Filter Pane Modal */}
      {isFilterPaneOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" aria-hidden="true" onClick={() => setIsFilterPaneOpen(false)}></div>
          <div className="relative flex w-full max-w-xs h-full bg-white shadow-xl">
            <FilterPane
                allProducts={allProducts}
                stores={stores}
                currentFilters={filters}
                onFilterChange={handleFilterChange}
                onClearAllFilters={clearFiltersForPane}
                isMobileView={true}
                onMobileClose={() => setIsFilterPaneOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Desktop Static Filter Pane */}
      <div className="hidden lg:block lg:w-64 xl:w-72 lg:sticky lg:top-24 lg:self-start lg:max-h-[calc(100vh-6rem)]">
        <FilterPane
            allProducts={allProducts}
            stores={stores}
            currentFilters={filters}
            onFilterChange={handleFilterChange}
            onClearAllFilters={clearFiltersForPane}
            isMobileView={false}
        />
      </div>


      {/* Main Content Area */}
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

        {locationError && !isZipModalOpen &&
        !(userLocation?.latitude === DEFAULT_LOCATION.latitude && userLocation?.longitude === DEFAULT_LOCATION.longitude && enteredZipCode) && (
            <p className={`text-sm p-3 rounded-md text-yellow-800 bg-yellow-100 border border-yellow-300`}>
                <strong className="font-semibold">Location Notice:</strong> {locationError}
            </p>
        )}
        
        {getActiveFilterSummary()}

        {newArrivals.length > 0 && (
          <ProductCarousel 
            title="New Arrivals" 
            products={newArrivals} 
            icon={ArrowUpTrayIcon}
            onLoadMore={handleLoadMoreNewArrivals}
            hasMore={hasMoreNewArrivals}
          />
        )}

        {popularItems.length > 0 && (
          <ProductCarousel 
            title="Popular Right Now" 
            products={popularItems} 
            icon={FireIcon}
            onLoadMore={handleLoadMorePopularItems}
            hasMore={hasMorePopularItems}
          />
        )}
        
        {recommendedForYouItems.length > 0 && (
            <ProductCarousel 
                title="Just For You" 
                products={recommendedForYouItems} 
                icon={LightBulbIcon}
                onLoadMore={handleLoadMoreRecommendedItems}
                hasMore={hasMoreRecommendedItems}
            />
        )}


        {/* Explore All Products Grid */}
        <section aria-labelledby="explore-all-products-title" id="explore-all-products-grid">
          <h2 id="explore-all-products-title" className="text-2xl font-semibold text-gray-700 mb-1 flex items-center">
             <CubeIcon className="h-6 w-6 mr-2 text-purple-600"/>
             {filters.selectedCategories.length > 0 || filters.selectedStoreId ? 'Filtered Products' : 'Explore All Products'}
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            {filters.selectedCategories.length > 0 || filters.selectedStoreId ? `Showing ${gridProducts.length} product(s) matching your selection.` : `Browse all available products. Use filters to narrow your search.`}
          </p>

          {gridProducts.length === 0 && !isLoading && !isZipModalOpen ? (
            <div className="text-center py-10 bg-gray-50 rounded-lg">
              <SparklesIcon className="h-12 w-12 text-purple-400 mx-auto mb-4" />
              <p className="text-gray-600 text-lg mb-2">No products match your current filters.</p>
              <p className="text-sm text-gray-500">Try adjusting or clearing your filters for a wider selection.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {gridProducts.map((product) => (
                <ProductCard key={product.id} product={product} variant="compact" />
              ))}
            </div>
          )}
        </section>

         {/* Shop by Category Section - Moved to bottom */}
         {categoryShowcaseData.length > 0 && (
          <section aria-labelledby="shop-by-category-title" className="mt-12 pt-8 border-t border-gray-200">
            <h2 id="shop-by-category-title" className="text-2xl font-semibold text-gray-700 mb-4 flex items-center">
                <Squares2X2Icon className="h-6 w-6 mr-2 text-purple-600" />Explore More Categories
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {categoryShowcaseData.map(data => (
                <CategoryShowcaseItem
                  key={data.category}
                  category={data.category}
                  onClick={() => handleCategoryShowcaseSelect(data.category)}
                  productImageUrl={data.productImageUrl}
                  isActive={filters.selectedCategories.includes(data.category)}
                />
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
};

export default ShopPage;
