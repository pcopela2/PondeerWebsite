
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { ShoppingBagIcon } from '@heroicons/react/24/outline';

const CartIcon: React.FC = () => {
  const { itemCount } = useCart();

  return (
    <NavLink
      to="/cart"
      className={({ isActive }) =>
        `relative flex items-center text-gray-600 hover:text-purple-600 transition-colors md:flex-row flex-col md:p-0 p-1 rounded-md ${isActive ? 'text-purple-600 md:bg-transparent bg-purple-50 font-semibold' : ''}`
      }
      aria-label="Shopping Cart"
    >
      <ShoppingBagIcon className="h-6 w-6 md:mr-1" />
      <span className="md:inline text-xs md:text-sm">Cart</span>
      {itemCount > 0 && (
        <span className="absolute -top-2 -right-0 md:-right-3 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
          {itemCount}
        </span>
      )}
    </NavLink>
  );
};

export default CartIcon;
