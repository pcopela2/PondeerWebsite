"use client";

import React from 'react';
import Link from 'next/link';
import PageRenderer from '@/components/PageRenderer';

const HomePage: React.FC = () => {
  // Fallback content if no published homepage exists
  const fallbackContent = (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <header className="bg-white shadow-sm rounded-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome to Pondeer</h1>
          <p className="text-gray-600">Your local marketplace for discovering and connecting with local businesses.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">Browse Products</h2>
            <p className="text-gray-600 mb-4">Discover amazing products from local stores.</p>
            <Link
              href="/shop"
              className="inline-block bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 transition-colors"
            >
              Shop Now
            </Link>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">Your Account</h2>
            <p className="text-gray-600 mb-4">Manage your profile and orders.</p>
            <Link
              href="/profile"
              className="inline-block bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 transition-colors"
            >
              View Profile
            </Link>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">Shopping Cart</h2>
            <p className="text-gray-600 mb-4">Review your cart and checkout.</p>
            <Link
              href="/cart"
              className="inline-block bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors"
            >
              View Cart
            </Link>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <PageRenderer
      pageType="HOME"
      fallbackContent={fallbackContent}
    />
  );
};

export default HomePage;