'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { CheckCircleIcon, ArrowRightIcon } from '@heroicons/react/24/outline';

export default function CheckoutPage() {
  const { cartItems, clearCart, itemCount } = useCart();
  const { currentUser } = useAuth();
  const [checkoutUrls, setCheckoutUrls] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState<Record<string, boolean>>({});

  const groupedByStore = cartItems.reduce((acc, item) => {
    if (!acc[item.storeId]) {
      acc[item.storeId] = {
        storeName: item.storeName,
        items: [],
        subtotal: 0,
      };
    }
    acc[item.storeId].items.push(item);
    acc[item.storeId].subtotal += item.price * item.quantity;
    return acc;
  }, {} as Record<string, { storeName: string; items: any[]; subtotal: number }>);

  const handleCheckout = async (storeId: string) => {
    setIsProcessing(prev => ({ ...prev, [storeId]: true }));
    
    const checkoutUrl = `https://checkout-placeholder.com?store=${storeId}`;
    setCheckoutUrls(prev => ({ ...prev, [storeId]: checkoutUrl }));
    
    window.open(checkoutUrl, '_blank');
    setIsProcessing(prev => ({ ...prev, [storeId]: false }));
  };

    if (itemCount === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">No Items to Checkout</h1>
        <p className="text-gray-600 mb-8">Your cart is empty</p>
        <Link
          href="/shop"
          className="inline-block bg-purple-600 text-white py-3 px-6 rounded-md hover:bg-purple-700 transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  const allCheckedOut = Object.keys(groupedByStore).every(storeId => checkoutUrls[storeId]);

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Checkout</h1>

      {Object.keys(groupedByStore).length > 1 && !allCheckedOut && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h2 className="text-lg font-semibold text-blue-900 mb-2">Multi-Store Checkout</h2>
          <p className="text-blue-800">
            Your items are from {Object.keys(groupedByStore).length} different stores. 
            You'll complete a separate checkout for each store. Click the checkout button for each store below.
          </p>
        </div>
      )}

      {allCheckedOut && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
          <div className="flex items-center mb-2">
            <CheckCircleIcon className="h-6 w-6 text-green-600 mr-2" />
            <h2 className="text-lg font-semibold text-green-900">All Checkouts Initiated</h2>
          </div>
          <p className="text-green-800 mb-4">
            You've opened checkout pages for all stores. Please complete your purchases in the opened tabs.
          </p>
          <button
            onClick={() => {
              if (confirm('Clear your cart? This cannot be undone.')) {
                clearCart();
              }
            }}
            className="bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors"
          >
            Clear Cart
          </button>
        </div>
      )}

      <div className="space-y-6">
        {Object.entries(groupedByStore).map(([storeId, { storeName, items, subtotal }]) => (
          <div key={storeId} className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-start mb-4">
                <div>
                <h2 className="text-2xl font-bold text-gray-800">{storeName}</h2>
                <p className="text-gray-600">{items.length} {items.length === 1 ? 'item' : 'items'}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Subtotal</p>
                <p className="text-2xl font-bold text-purple-600">${subtotal.toFixed(2)}</p>
              </div>
            </div>

            <div className="border-t pt-4 mb-4">
              {items.map((item) => (
                <div key={item.id} className="flex items-center space-x-4 mb-3">
                  <img src={item.imageUrl} alt={item.title} className="w-16 h-16 object-cover rounded" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{item.title}</p>
                    <p className="text-sm text-gray-600">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                    </div>
                  <p className="font-semibold text-gray-800">
                    ${(item.price * item.quantity).toFixed(2)}
                    </p>
                </div>
              ))}
        </div>

            {checkoutUrls[storeId] ? (
              <div className="bg-green-50 border border-green-200 rounded-md p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <CheckCircleIcon className="h-5 w-5 text-green-600 mr-2" />
                    <span className="text-green-800 font-medium">Checkout opened</span>
                </div>
                  <button
                    onClick={() => window.open(checkoutUrls[storeId], '_blank')}
                    className="text-purple-600 hover:text-purple-800 font-medium"
                  >
                    Reopen Checkout
                  </button>
                </div>
              </div>
            ) : (
            <button
                onClick={() => handleCheckout(storeId)}
                disabled={isProcessing[storeId]}
                className="w-full bg-purple-600 text-white py-3 px-6 rounded-md hover:bg-purple-700 transition-colors flex items-center justify-center font-semibold disabled:bg-gray-400"
              >
                {isProcessing[storeId] ? (
                  'Processing...'
                ) : (
                  <>
                    Checkout with {storeName}
                    <ArrowRightIcon className="h-5 w-5 ml-2" />
                  </>
                )}
            </button>
            )}
          </div>
        ))}
        </div>

      <div className="mt-8 text-center text-sm text-gray-600">
        <p>You'll be redirected to each store's secure checkout page.</p>
        <p>Return here after completing all purchases.</p>
      </div>
    </div>
  );
}
