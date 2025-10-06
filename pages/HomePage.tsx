
import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useProducts } from '../contexts/ProductContext';
import { useStores } from '../contexts/StoreContext';
import { useLocationContext } from '../contexts/LocationContext'; 
import { calculateDistance } from '../utils/geolocation'; 
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import StoreHeaderBanner from '../components/StoreHeaderBanner'; // Import StoreHeaderBanner
import { Product, StoreConfig } from '../types'; // Import StoreConfig
import { ALL_US_RADIUS_VALUE, DEFAULT_LOCATION } from '../constants';
import { MapPinIcon, TagIcon } from '@heroicons/react/24/outline';

const HomePage: React.FC = () => {
  const { products: allProducts, isLoading: productsLoading, error: productsError } = useProducts();
  const { stores } = useStores();
  const { 
    userLocation, 
    radius, 
    isLocating: locationLoading, 
    locationError, 
    isZipModalOpen, 
    enteredZipCode,
    openRadiusModal 
  } = useLocationContext();
  const [searchParams] = useSearchParams();
  const storeFilterId = searchParams.get('storeFilterId');

  const [currentStore, setCurrentStore] = useState<StoreConfig | null>(null);

  const isLoading = productsLoading || (locationLoading && !userLocation && !enteredZipCode);

  useEffect(() => {
    if (storeFilterId) {
      const storeDetails = stores.find(s => s.id === storeFilterId) || null;
      setCurrentStore(storeDetails);
    } else {
      setCurrentStore(null);
    }
  }, [storeFilterId, stores]);

  const displayedProducts = useMemo(() => {
    if (isLoading && !isZipModalOpen && radius !== ALL_US_RADIUS_VALUE) return []; 
    
    let productsToDisplay = allProducts;

    if (storeFilterId) {
      productsToDisplay = productsToDisplay.filter(product => product.storeId === storeFilterId);
    }

    if (radius !== ALL_US_RADIUS_VALUE && userLocation && productsToDisplay.length > 0 && !storeFilterId) { // Only apply radius filter if not viewing specific store
      productsToDisplay = productsToDisplay.filter(product => {
        const store = stores.find(s => s.id === product.storeId);
        if (store && store.latitude && store.longitude) {
          const distance = calculateDistance(
            userLocation.latitude,
            userLocation.longitude,
            store.latitude,
            store.longitude
          );
          return distance <= radius;
        }
        return false; 
      });
    }
    return productsToDisplay;
  }, [allProducts, isLoading, userLocation, radius, storeFilterId, stores, isZipModalOpen]);


  if (isLoading && !isZipModalOpen) { 
    return <LoadingSpinner />;
  }

  if (productsError) {
    return <div className="text-center text-red-500 py-10">{productsError}</div>;
  }
  
  const noProductsMessage = () => {
    if (storeFilterId) return "No products found from this store.";
    if (radius !== ALL_US_RADIUS_VALUE && userLocation) {
        if (userLocation.latitude === DEFAULT_LOCATION.latitude && userLocation.longitude === DEFAULT_LOCATION.longitude && enteredZipCode) {
            return `No products found within ${radius} miles of ZIP ${enteredZipCode} (approx. location). Try expanding your radius.`;
        }
        if (!(userLocation.latitude === DEFAULT_LOCATION.latitude && userLocation.longitude === DEFAULT_LOCATION.longitude)) {
            return `No products found within ${radius} miles of your location. Try expanding your radius or shopping 'All US'.`;
        }
    }
    if (radius !== ALL_US_RADIUS_VALUE && !userLocation && !locationLoading && !enteredZipCode) {
        return "Location not available. Set your location or shop 'All US'.";
    }
    return "No products found. Try adding stores in Settings if you are an admin.";
  }

  const PillButton: React.FC<{ text: string; onClick: () => void; icon?: React.ElementType, 'aria-label'?: string }> = ({ text, onClick, icon: Icon, ...props }) => (
    <button
      onClick={onClick}
      className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs sm:text-sm font-medium hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50 flex items-center space-x-1"
      aria-label={props['aria-label'] || `Filter by ${text}`}
    >
      {Icon && <Icon className="h-4 w-4" />}
      <span>{text}</span>
    </button>
  );

  const getSubtitleAndLocationInfo = () => {
    if (storeFilterId) return null; // Subtitle handled by StoreHeaderBanner or lack thereof

    const pills = [];
    if (radius === ALL_US_RADIUS_VALUE) {
      pills.push(<PillButton key="all-us" text="All US Locations" onClick={openRadiusModal} icon={MapPinIcon} aria-label="Adjust to shop All US Locations or set a radius"/>);
    } else if (userLocation) { 
      if (userLocation.latitude === DEFAULT_LOCATION.latitude && userLocation.longitude === DEFAULT_LOCATION.longitude && enteredZipCode) {
        pills.push(<PillButton key="radius-zip" text={`${radius} miles`} onClick={openRadiusModal} icon={MapPinIcon} aria-label={`Adjust shopping radius, currently ${radius} miles`}/>);
        pills.push(<PillButton key="zip" text={`ZIP: ${enteredZipCode}`} onClick={openRadiusModal} icon={TagIcon} aria-label={`Shopping around ZIP code ${enteredZipCode}, click to adjust`}/>);
      } else if (!(userLocation.latitude === DEFAULT_LOCATION.latitude && userLocation.longitude === DEFAULT_LOCATION.longitude)) {
        pills.push(<PillButton key="radius-current" text={`${radius} miles (Current Location)`} onClick={openRadiusModal} icon={MapPinIcon} aria-label={`Adjust shopping radius, currently ${radius} miles from current location`}/>);
      } else {
         pills.push(<PillButton key="radius-default" text={`${radius} miles`} onClick={openRadiusModal} icon={MapPinIcon} aria-label={`Adjust shopping radius, currently ${radius} miles`}/>);
      }
    } else if (locationLoading && !userLocation && !enteredZipCode) {
      return <p className="text-sm text-gray-500 mb-6">Determining your location for local products...</p>;
    }
    
    if (pills.length > 0) {
      return (
        <div className="flex items-center space-x-2 mb-6">
          <span className="text-sm text-gray-700">Showing:</span>
          {pills}
        </div>
      );
    }
    return null; 
  }

  return (
    <div>
      {currentStore ? (
        <StoreHeaderBanner store={currentStore} />
      ) : (
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Discover Products</h1>
      )}
      {!storeFilterId && getSubtitleAndLocationInfo()} {/* Only show location pills if not viewing a specific store */}
      
      {locationError && !isZipModalOpen && !storeFilterId && // Only show if not on specific store page
       !(userLocation?.latitude === DEFAULT_LOCATION.latitude && userLocation?.longitude === DEFAULT_LOCATION.longitude && enteredZipCode) && (
          <p className={`text-sm p-2 rounded-md mb-4 text-yellow-700 bg-yellow-50`}>
              {locationError}
          </p>
      )}

      {storeFilterId && (
        <div className="mb-6">
            <Link to="/" className="text-purple-600 hover:text-purple-800 font-medium text-sm inline-flex items-center">
                <ChevronLeftIcon className="h-4 w-4 mr-1" /> Back to all products
            </Link>
        </div>
      )}

      {displayedProducts.length === 0 && !isLoading && !isZipModalOpen ? (
        <div className="text-center py-10">
          <p className="text-gray-500">{noProductsMessage()}</p>
          {(storeFilterId || (radius !== ALL_US_RADIUS_VALUE && userLocation) || (!userLocation && !locationLoading && !enteredZipCode)) && (
              <button 
                onClick={openRadiusModal} 
                className="mt-4 inline-block bg-purple-600 text-white py-2 px-4 rounded hover:bg-purple-700"
              >
                View All Products / Adjust Radius
              </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {displayedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

// Simple ChevronLeftIcon for the back button
const ChevronLeftIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
    </svg>
);


export default HomePage;