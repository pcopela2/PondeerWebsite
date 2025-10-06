"use client";

import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from 'react';
import { Product, StoreConfig } from '../types';
import { fetchProductsFromStore } from '../services/shopifyService';
import { useStores } from './StoreContext';

interface ProductContextType {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  fetchAllProducts: () => Promise<void>;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { stores } = useStores();

  const fetchAllProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const allFetchedProducts: Product[] = [];
      // Use a Set to track unique product IDs to avoid duplicates if stores have overlapping products
      const uniqueProductIds = new Set<string>();

      // Make a stable copy of stores for the loop, if stores itself is not stable
      const currentStores = [...stores]; 

      for (const store of currentStores) {
        const storeProducts = await fetchProductsFromStore(store);
        storeProducts.forEach(p => {
          if (!uniqueProductIds.has(p.id)) {
            allFetchedProducts.push(p);
            uniqueProductIds.add(p.id);
          }
        });
      }
      setProducts(allFetchedProducts);
    } catch (err) {
      console.error("Failed to fetch products:", err);
      setError('Failed to load products. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  }, [stores]); // Dependency on stores ensures re-fetch when store config changes.

  useEffect(() => {
    fetchAllProducts();
  }, [fetchAllProducts]);

  return (
    <ProductContext.Provider value={{ products, isLoading, error, fetchAllProducts }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = (): ProductContextType => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};
