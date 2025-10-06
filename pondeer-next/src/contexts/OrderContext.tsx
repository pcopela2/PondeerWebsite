"use client";

import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect } from 'react';
import { Order, CartItem, OrderItem, ShippingAddress, PaymentDetails } from '../types';
import { MOCK_ORDERS_DB_KEY } from '../constants';
import { useAuth } from './AuthContext';

interface OrderContextType {
  orders: Order[];
  placeOrder: (
    cartItems: CartItem[], 
    shippingAddress: ShippingAddress, 
    paymentDetails: PaymentDetails
  ) => Promise<Order | null>;
  getUserOrders: () => Order[];
  getOrderById: (orderId: string) => Order | undefined;
  isLoading: boolean;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    setIsLoading(true);
    try {
      const storedOrders = localStorage.getItem(MOCK_ORDERS_DB_KEY);
      if (storedOrders) {
        setOrders(JSON.parse(storedOrders));
      }
    } catch (error) {
      console.error("Failed to load orders from localStorage", error);
      setOrders([]); // Fallback to empty array on error
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveOrdersToLocalStorage = useCallback((updatedOrders: Order[]) => {
    try {
      localStorage.setItem(MOCK_ORDERS_DB_KEY, JSON.stringify(updatedOrders));
    } catch (error) {
      console.error("Failed to save orders to localStorage", error);
    }
  }, []);

  const placeOrder = useCallback(async (
    cartItems: CartItem[], 
    shippingAddress: ShippingAddress, 
    paymentDetails: PaymentDetails
  ): Promise<Order | null> => {
    if (!currentUser) {
      console.error("Cannot place order: User not logged in.");
      return null;
    }
    if (cartItems.length === 0) {
      console.error("Cannot place order: Cart is empty.");
      return null;
    }

    setIsLoading(true);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 700));

    const orderItems: OrderItem[] = cartItems.map(item => ({
      ...item,
      priceAtPurchase: item.price, // Capture price at time of order
    }));

    const totalAmount = orderItems.reduce((sum, item) => sum + item.priceAtPurchase * item.quantity, 0);

    const newOrder: Order = {
      id: `order-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      userId: currentUser.id,
      items: orderItems,
      totalAmount,
      orderDate: new Date().toISOString(),
      shippingAddress,
      paymentDetails, // Storing simulated details
      status: 'Completed', // Simulate immediate completion for now
    };

    setOrders(prevOrders => {
      const updatedOrders = [...prevOrders, newOrder];
      saveOrdersToLocalStorage(updatedOrders);
      return updatedOrders;
    });
    setIsLoading(false);
    return newOrder;
  }, [currentUser, saveOrdersToLocalStorage]);

  const getUserOrders = useCallback((): Order[] => {
    if (!currentUser) return [];
    return orders.filter(order => order.userId === currentUser.id).sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
  }, [orders, currentUser]);

  const getOrderById = useCallback((orderId: string): Order | undefined => {
    return orders.find(order => order.id === orderId);
  }, [orders]);

  return (
    <OrderContext.Provider value={{ orders, placeOrder, getUserOrders, getOrderById, isLoading }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = (): OrderContextType => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};
