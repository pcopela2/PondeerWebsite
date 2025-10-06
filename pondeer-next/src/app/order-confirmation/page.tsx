"use client";

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useOrders } from '../../contexts/OrderContext';
import { Order } from '../../types';
import { CheckCircleIcon, ShoppingBagIcon } from '@heroicons/react/24/solid';
import LoadingSpinner from '../../components/LoadingSpinner';

const OrderConfirmationPage: React.FC = () => {
  const params = useParams();
  const orderId = params.orderId as string;
  const { getOrderById, isLoading: ordersLoading } = useOrders();
  const [order, setOrder] = useState<Order | undefined | null>(undefined); // null means not found after loading

  useEffect(() => {
    if (!ordersLoading && orderId) {
      const foundOrder = getOrderById(orderId);
      setOrder(foundOrder);
    }
  }, [orderId, getOrderById, ordersLoading]);

  if (ordersLoading || order === undefined) {
    return <LoadingSpinner />;
  }

  if (order === null) {
    return (
      <div className="text-center py-10">
        <h1 className="text-2xl font-bold text-red-600 mb-4">Order Not Found</h1>
        <p className="text-gray-600">The order you are looking for does not exist or could not be retrieved.</p>
        <Link href="/profile" className="mt-6 inline-block bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700">
          View Your Orders
        </Link>
      </div>
    );
  }
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <div className="bg-white shadow-xl rounded-lg p-6 sm:p-8 text-center">
        <CheckCircleIcon className="h-20 w-20 text-green-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold text-gray-800 mb-3">Thank You For Your Order!</h1>
        <p className="text-gray-600 mb-1">Your order <span className="font-semibold text-purple-600">#{order.id.slice(-8)}</span> has been placed successfully.</p>
        <p className="text-sm text-gray-500 mb-6">Order Date: {formatDate(order.orderDate)}</p>
      </div>

      <div className="bg-white shadow-xl rounded-lg p-6 sm:p-8 mt-8">
        <h2 className="text-2xl font-semibold text-gray-700 mb-6 border-b pb-3 flex items-center">
            <ShoppingBagIcon className="h-7 w-7 mr-3 text-purple-600" /> Order Summary
        </h2>

        {/* Items */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">Items Ordered:</h3>
          {order.items.map(item => (
            <div key={item.id} className="flex justify-between items-start py-3 border-b last:border-b-0">
              <div className="flex items-center">
                <Link href={`/product-detail/${item.id}`} className="flex-shrink-0">
                    <img src={item.imageUrl} alt={item.name} className="w-16 h-16 object-cover rounded-md mr-4 shadow hover:opacity-90 transition-opacity"/>
                </Link>
                <div>
                    <Link href={`/product-detail/${item.id}`} className="font-medium text-gray-800 hover:text-purple-600 transition-colors">{item.name}</Link>
                    <p className="text-sm text-gray-500">Qty: {item.quantity} @ ${item.priceAtPurchase.toFixed(2)} each</p>
                    <p className="text-sm text-gray-500">From: {item.storeSource}</p>
                </div>
              </div>
              <p className="text-gray-700 font-medium">${(item.priceAtPurchase * item.quantity).toFixed(2)}</p>
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Shipping Details */}
            <div>
                <h3 className="text-lg font-semibold text-gray-700 mb-3">Shipping To:</h3>
                <div className="bg-gray-50 p-4 rounded-md space-y-1 text-sm text-gray-600">
                    <p><strong>{order.shippingAddress.fullName}</strong></p>
                    <p>{order.shippingAddress.addressLine1}</p>
                    {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
                    <p>{order.shippingAddress.city}, {order.shippingAddress.stateOrProvince} {order.shippingAddress.postalCode}</p>
                    <p>{order.shippingAddress.country}</p>
                    {order.shippingAddress.phoneNumber && <p>Phone: {order.shippingAddress.phoneNumber}</p>}
                </div>
            </div>

            {/* Payment Details */}
            <div>
                <h3 className="text-lg font-semibold text-gray-700 mb-3">Payment (Simulated):</h3>
                <div className="bg-gray-50 p-4 rounded-md space-y-1 text-sm text-gray-600">
                    <p><strong>{order.paymentDetails.cardholderName}</strong></p>
                    <p>{order.paymentDetails.paymentMethodType} ending in {order.paymentDetails.cardNumberMasked.slice(-4)}</p>
                    <p>Expiry: {order.paymentDetails.expiryDate}</p>
                    <p className="italic text-xs text-gray-500">This is simulated payment information.</p>
                </div>
            </div>
        </div>
        
        {/* Total */}
        <div className="mt-6 pt-6 border-t">
          <div className="flex justify-between items-center font-bold text-xl text-gray-800">
            <span>Order Total:</span>
            <span className="text-purple-600">${order.totalAmount.toFixed(2)}</span>
          </div>
          <p className="text-right text-sm text-gray-500 mt-1">Status: <span className="font-medium text-green-600">{order.status}</span></p>
        </div>
      </div>

      <div className="mt-10 text-center space-x-4">
        <Link 
            href="/" 
            className="bg-purple-600 text-white py-3 px-6 rounded-md hover:bg-purple-700 transition-colors text-md font-semibold shadow-md hover:shadow-lg"
        >
          Continue Shopping
        </Link>
        <Link 
            href="/profile" 
            className="bg-gray-200 text-gray-700 py-3 px-6 rounded-md hover:bg-gray-300 transition-colors text-md font-semibold shadow-md hover:shadow-lg"
        >
          View Order History
        </Link>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;