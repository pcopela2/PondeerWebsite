"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useProducts } from '../../contexts/ProductContext';
import { useStores } from '../../contexts/StoreContext';
import { useLocationContext } from '../../contexts/LocationContext';
import { calculateDistance } from '../../utils/geolocation';
import { Product, StoreConfig } from '../../types';
import ProductCard from '../../components/ProductCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { BuildingStorefrontIcon, CubeIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { ALL_US_RADIUS_VALUE, DEFAULT_LOCATION } from '../../constants';

const SearchPage: React.FC = () => {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const storeFilter = searchParams.get('store') || '';

  const { products: allProducts, isLoading: productsLoading, error: productsError } = useProducts();
  const { stores } = useStores();
  const { 
    userLocation, 
    radius, 
    isLocating: locationLoading, 
    locationError,
    isZipModalOpen, // To know if the ZIP modal is active
    enteredZipCode
  } = useLocationContext();

  const isLoading = productsLoading || (locationLoading && !userLocation);

  const { filteredProducts, filteredStores } = useMemo(() => {
    if ((locationLoading && !userLocation && radius !== ALL_US_RADIUS_VALUE && !isZipModalOpen) || !query) {
      return { filteredProducts: [], filteredStores: [] };
    }

    const lowerCaseQuery = query.toLowerCase();
    
    let matchedProducts = allProducts.filter(p => 
      p.name.toLowerCase().includes(lowerCaseQuery) || 
      p.description.toLowerCase().includes(lowerCaseQuery)
    );
    
    let matchedStores = stores.filter(s => 
      s.name.toLowerCase().includes(lowerCaseQuery)
    );

    if (radius !== ALL_US_RADIUS_VALUE && userLocation) {
      matchedProducts = matchedProducts.filter(product => {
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
      
      const productStoreIdsInRadius = new Set(matchedProducts.map(p => p.storeId));
      matchedStores = matchedStores.filter(store => productStoreIdsInRadius.has(store.id));
    }
    
    return { filteredProducts: matchedProducts, filteredStores: matchedStores };

  }, [query, allProducts, stores, radius, userLocation, locationLoading, isZipModalOpen]);


  if (isLoading && query && !isZipModalOpen) {
    return <LoadingSpinner />;
  }

  if (productsError) {
    return <div className="text-center text-red-500 py-10">Error loading data: {productsError}</div>;
  }

  const noResults = filteredProducts.length === 0 && filteredStores.length === 0;

  const getSearchSubtitle = () => {
    if (!query) return null;
    if (radius === ALL_US_RADIUS_VALUE) return <p className="text-sm text-gray-500 mb-6">Searching all available US locations.</p>;
    if (userLocation) {
      if (userLocation.latitude === DEFAULT_LOCATION.latitude && userLocation.longitude === DEFAULT_LOCATION.longitude && enteredZipCode) {
        return <p className="text-sm text-gray-500 mb-6">Searching within {radius} miles of ZIP {enteredZipCode} (approx. location).</p>;
      }
      return <p className="text-sm text-gray-500 mb-6">Searching within {radius} miles of your current location.</p>;
    }
    if (locationLoading && !userLocation) return <p className="text-sm text-gray-500 mb-6">Determining your location to refine search...</p>;
    return null;
  }


  return (
    <div className="container mx-auto py-8 px-4">
      {query ? (
        <>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Search Results for: <span className="text-purple-600">"{query}"</span>
          </h1>
          {getSearchSubtitle()}
          {locationError && !isZipModalOpen && (
             <p className={`text-sm p-2 rounded-md mb-4 ${
              (userLocation?.latitude === DEFAULT_LOCATION.latitude && userLocation?.longitude === DEFAULT_LOCATION.longitude)
              ? 'text-orange-700 bg-orange-50' 
              : 'text-yellow-700 bg-yellow-50' 
             }`}>
              {locationError}
             </p>
          )}
        </>
      ) : (
         <h1 className="text-3xl font-bold text-gray-800 mb-8">Search Pondeer</h1>
      )}


      {noResults && query && !isLoading && !isZipModalOpen ? (
        <div className="text-center text-gray-500 py-10 bg-white shadow-lg rounded-lg p-8">
          <MagnifyingGlassIcon className="h-16 w-16 text-purple-400 mx-auto mb-6" />
          <p className="text-xl">No products or stores found matching your search{getSearchSubtitle() ? " " + getSearchSubtitle()?.props?.children.toString().toLowerCase().replace('searching ', '') : ""}.</p>
          <p className="text-gray-600 mt-2">Try a different search term, expanding your radius, or browse our categories.</p>
           <Link
            href="/"
            className="mt-6 inline-block bg-purple-600 text-white py-2 px-5 rounded-md hover:bg-purple-700 transition-colors font-semibold"
            >
                Back to Home
            </Link>
        </div>
      ) : !query && !isLoading && !isZipModalOpen ? ( // Show if no query and not loading/modal
         <div className="text-center text-gray-500 py-10 bg-white shadow-lg rounded-lg p-8">
            <p className="text-xl">Please enter a search term in the bar above to find products and stores.</p>
         </div>
      ) : (!isLoading && !isZipModalOpen && ( // Only render results if not loading and zip modal not open
        <div className="space-y-12">
          {filteredProducts.length > 0 && (
            <section>
              <h2 className="text-2xl font-semibold text-gray-700 mb-6 flex items-center">
                <CubeIcon className="h-7 w-7 mr-3 text-purple-600" /> Matching Products ({filteredProducts.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}

          {filteredStores.length > 0 && (
            <section>
              <h2 className="text-2xl font-semibold text-gray-700 mb-6 flex items-center">
                <BuildingStorefrontIcon className="h-7 w-7 mr-3 text-indigo-600" /> Matching Stores ({filteredStores.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredStores.map((store) => (
                  <Link
                    href={`/?storeFilterId=${store.id}`}
                    key={store.id}
                    className="block bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow transform hover:scale-105"
                  >
                    <h3 className="text-xl font-semibold text-indigo-700 mb-2">{store.name}</h3>
                    <p className="text-sm text-gray-500 mb-1">Store ID: {store.id}</p>
                    {store.latitude && store.longitude && userLocation && (
                        <p className="text-xs text-gray-400">
                            Approx. {calculateDistance(userLocation.latitude, userLocation.longitude, store.latitude, store.longitude).toFixed(1)} mi away
                        </p>
                    )}
                    <div className="mt-4 text-right">
                        <span className="text-sm font-medium text-purple-600 hover:text-purple-800">
                            View Products &rarr;
                        </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      ))}
    </div>
  );
};

export default SearchPage;
