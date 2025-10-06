"use client";

import React from 'react';
import { AuthProvider } from '../contexts/AuthContext';
import { CartProvider } from '../contexts/CartContext';
import { StoreProvider } from '../contexts/StoreContext';
import { ProductProvider } from '../contexts/ProductContext';
import { LocationProvider } from '../contexts/LocationContext';
import { OrderProvider } from '../contexts/OrderContext';

interface ProvidersProps {
  children: React.ReactNode;
}

export default function Providers({ children }: ProvidersProps) {
  return (
    <AuthProvider>
      <CartProvider>
        <StoreProvider>
          <ProductProvider>
            <LocationProvider>
              <OrderProvider>
                {children}
              </OrderProvider>
            </LocationProvider>
          </ProductProvider>
        </StoreProvider>
      </CartProvider>
    </AuthProvider>
  );
}
