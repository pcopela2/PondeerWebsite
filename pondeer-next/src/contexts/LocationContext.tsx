"use client";

import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from 'react';
import { DEFAULT_SHOPPING_RADIUS_MILES, ALL_US_RADIUS_VALUE, DEFAULT_LOCATION } from '../constants';

interface UserCoordinates {
  latitude: number;
  longitude: number;
}

interface LocationState {
  userLocation: UserCoordinates | null;
  radius: number; // in miles, or ALL_US_RADIUS_VALUE for "All US"
  isLocating: boolean;
  locationError: string | null;
  isZipModalOpen: boolean;
  enteredZipCode: string | null;
  isRadiusModalOpen: boolean; // New: For RadiusControlModal
}

interface LocationContextType extends LocationState {
  fetchUserLocation: () => void;
  setShoppingRadius: (newRadius: number) => void;
  handleZipSubmit: (zip: string) => void;
  handleShopAllUSFromZipModal: () => void;
  handleZipModalCloseWithoutChoice: () => void;
  closeZipModal: () => void;
  openRadiusModal: () => void; 
  closeRadiusModal: () => void; 
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [userLocation, setUserLocation] = useState<UserCoordinates | null>(null);
  const [radius, setRadius] = useState<number>(DEFAULT_SHOPPING_RADIUS_MILES);
  const [isLocating, setIsLocating] = useState<boolean>(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isZipModalOpen, setIsZipModalOpen] = useState<boolean>(false);
  const [enteredZipCode, setEnteredZipCode] = useState<string | null>(null);
  const [isRadiusModalOpen, setIsRadiusModalOpen] = useState<boolean>(false); 

  const fetchUserLocation = useCallback(() => {
    setIsLocating(true);
    setLocationError(null);
    // setEnteredZipCode(null); // Keep zip code if user previously entered it, unless explicitly clearing

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setIsLocating(false);
          setIsZipModalOpen(false); 
          setLocationError(null);
          setEnteredZipCode(null); // Clear zip code if precise location is obtained
        },
        (error) => {
          console.warn(`Geolocation error: ${error.message}`);
          setLocationError(`We couldn't get your current location. You can enter your ZIP code or shop all US products.`);
          setIsLocating(false);
          if (!enteredZipCode) { // Only open ZIP modal if no ZIP already provided
            setIsZipModalOpen(true);
          } else {
            // If zip was already entered, and geolocation fails, fall back to using that zip.
            setUserLocation(DEFAULT_LOCATION); 
            setLocationError(`Showing results using a central US location (simulated for ZIP: ${enteredZipCode}). Adjust radius as needed.`);
          }
        },
        { timeout: 10000 }
      );
    } else {
      setLocationError('Geolocation is not supported by your browser. Please enter a ZIP code or shop all US products.');
      setIsLocating(false);
      if (!enteredZipCode) {
        setIsZipModalOpen(true); 
      } else {
        setUserLocation(DEFAULT_LOCATION);
        setLocationError(`Showing results using a central US location (simulated for ZIP: ${enteredZipCode}). Adjust radius as needed.`);
      }
    }
  }, [enteredZipCode]);

  useEffect(() => {
    fetchUserLocation();
  }, [fetchUserLocation]);

  const setShoppingRadius = useCallback((newRadius: number) => {
    setRadius(newRadius);
    if (newRadius === ALL_US_RADIUS_VALUE) {
        // Optionally, reset userLocation to default or null to signify "All US" context more strongly
        // setUserLocation(DEFAULT_LOCATION); 
        // setEnteredZipCode(null);
        setLocationError(null); // Clear location-specific errors when switching to All US
    }
  }, []);

  const handleZipSubmit = useCallback((zip: string) => {
    setEnteredZipCode(zip);
    setUserLocation(DEFAULT_LOCATION); // Simulate geocoding ZIP to a default location
    setRadius(DEFAULT_SHOPPING_RADIUS_MILES); 
    setIsZipModalOpen(false); 
    setLocationError(`Showing results using a central US location (simulated for ZIP: ${zip}). Adjust radius as needed.`);
    setIsLocating(false); 
  }, []);

  const handleShopAllUSFromZipModal = useCallback(() => {
    setRadius(ALL_US_RADIUS_VALUE);
    setUserLocation(DEFAULT_LOCATION); // Use default location as a fallback anchor
    setEnteredZipCode(null);
    setIsZipModalOpen(false);
    setLocationError(null); // Clear specific zip/geo error, just show all US
    setIsLocating(false);
  }, []);
  
  const handleZipModalCloseWithoutChoice = useCallback(() => {
    setRadius(ALL_US_RADIUS_VALUE);
    setUserLocation(DEFAULT_LOCATION); // Use default location
    setEnteredZipCode(null); // Ensure no ZIP is considered active
    setIsZipModalOpen(false);
    setLocationError("Location not provided. Showing products from All US.");
    setIsLocating(false);
  }, []);

  const closeZipModal = useCallback(() => {
    // If closing zip modal and no location/zip chosen, default to All US
    if (!userLocation && !enteredZipCode) {
        handleZipModalCloseWithoutChoice();
    } else {
        setIsZipModalOpen(false);
    }
  }, [userLocation, enteredZipCode, handleZipModalCloseWithoutChoice]);

  const openRadiusModal = useCallback(() => {
    setIsRadiusModalOpen(true);
  }, []);

  const closeRadiusModal = useCallback(() => {
    setIsRadiusModalOpen(false);
  }, []);

  return (
    <LocationContext.Provider
      value={{
        userLocation,
        radius,
        isLocating,
        locationError,
        isZipModalOpen,
        enteredZipCode,
        isRadiusModalOpen, 
        fetchUserLocation, // Exposed
        setShoppingRadius, // Exposed
        handleZipSubmit,
        handleShopAllUSFromZipModal,
        handleZipModalCloseWithoutChoice,
        closeZipModal,
        openRadiusModal, 
        closeRadiusModal, 
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocationContext = (): LocationContextType => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocationContext must be used within a LocationProvider');
  }
  return context;
};