'use client';

import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect } from 'react';
import { DEFAULT_SHOPPING_RADIUS_MILES, ALL_US_RADIUS_VALUE, DEFAULT_LOCATION } from '@/constants';

interface LocationContextType {
  userLocation: { latitude: number; longitude: number } | null;
  radius: number;
  isLocating: boolean;
  locationError: string | null;
  enteredZipCode: string | null;
  isZipModalOpen: boolean;
  isRadiusModalOpen: boolean;
  setShoppingRadius: (radius: number) => void;
  handleZipSubmit: (zipCode: string) => Promise<void>;
  handleShopAllUSFromZipModal: () => void;
  handleZipModalCloseWithoutChoice: () => void;
  openRadiusModal: () => void;
  closeRadiusModal: () => void;
  requestUserLocation: () => Promise<void>;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [radius, setRadius] = useState(DEFAULT_SHOPPING_RADIUS_MILES);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [enteredZipCode, setEnteredZipCode] = useState<string | null>(null);
  const [isZipModalOpen, setIsZipModalOpen] = useState(false);
  const [isRadiusModalOpen, setIsRadiusModalOpen] = useState(false);

  const requestUserLocation = useCallback(async () => {
    setIsLocating(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      setIsLocating(false);
      setIsZipModalOpen(true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setIsLocating(false);
      },
      (error) => {
        setLocationError('Unable to get your location');
        setIsLocating(false);
        setIsZipModalOpen(true);
      }
    );
  }, []);

  useEffect(() => {
    requestUserLocation();
  }, [requestUserLocation]);

  const setShoppingRadius = useCallback((newRadius: number) => {
    setRadius(newRadius);
  }, []);

  const handleZipSubmit = useCallback(async (zipCode: string) => {
    setEnteredZipCode(zipCode);
    setUserLocation(DEFAULT_LOCATION);
    setIsZipModalOpen(false);
  }, []);

  const handleShopAllUSFromZipModal = useCallback(() => {
    setRadius(ALL_US_RADIUS_VALUE);
    setIsZipModalOpen(false);
  }, []);

  const handleZipModalCloseWithoutChoice = useCallback(() => {
    setIsZipModalOpen(false);
  }, []);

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
        enteredZipCode,
        isZipModalOpen,
        isRadiusModalOpen,
        setShoppingRadius,
        handleZipSubmit,
        handleShopAllUSFromZipModal,
        handleZipModalCloseWithoutChoice,
        openRadiusModal,
        closeRadiusModal,
        requestUserLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  const context = useContext(LocationContext);
  if (!context) throw new Error('useLocationContext must be used within LocationProvider');
  return context;
}
