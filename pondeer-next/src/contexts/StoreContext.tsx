"use client";

import React, { createContext, useState, useContext, ReactNode, useCallback } from 'react';
import { StoreConfig } from '../types';
import { INITIAL_STORE_CONFIGS } from '../constants';

interface StoreContextType {
  stores: StoreConfig[];
  addStore: (store: StoreConfig) => void;
  updateStore: (updatedStore: StoreConfig) => void; // New: function to update a store
  removeStore: (storeId: string) => void;
  getStoreById: (storeId: string) => StoreConfig | undefined; // New: function to get a store by ID
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [stores, setStores] = useState<StoreConfig[]>(INITIAL_STORE_CONFIGS);

  const addStore = useCallback((store: StoreConfig) => {
    setStores((prevStores) => [...prevStores, store]);
  }, []);

  const updateStore = useCallback((updatedStore: StoreConfig) => {
    setStores((prevStores) => 
      prevStores.map(store => store.id === updatedStore.id ? updatedStore : store)
    );
  }, []);

  const removeStore = useCallback((storeId: string) => {
    setStores((prevStores) => prevStores.filter((s) => s.id !== storeId));
  }, []);

  const getStoreById = useCallback((storeId: string): StoreConfig | undefined => {
    return stores.find(store => store.id === storeId);
  }, [stores]);

  return (
    <StoreContext.Provider value={{ stores, addStore, updateStore, removeStore, getStoreById }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStores = (): StoreContextType => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStores must be used within a StoreProvider');
  }
  return context;
};