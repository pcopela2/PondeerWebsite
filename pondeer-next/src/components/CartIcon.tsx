"use client";

import React from 'react';
import Link from 'next/link';
import { useCart } from '../contexts/CartContext';
import { ShoppingBagIcon } from '@heroicons/react/24/outline';

const CartIcon: React.FC = () => {
  const { itemCount } = useCart();

  return (
    <Link
      href="/cart"
      className="relative flex items-center text-gray-600 hover:text-purple-600 transition-colors md:flex-row flex-col md:p-0 p-1 rounded-md"
      aria-label="Shopping Cart"
    >
      <ShoppingBagIcon className="h-6 w-6" />
      {itemCount > 0 && (
        <span className="absolute -top-2 -right-2 bg-purple-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
          {itemCount}
        </span>
      )}
    </Link>
  );
};

export default CartIcon;
