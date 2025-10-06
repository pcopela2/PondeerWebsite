"use client";

import React from 'react';
import Link from 'next/link';
import { Product } from '../types';
import { useCart } from '../contexts/CartContext';
import { ShoppingCartIcon, PlusIcon, MinusIcon, TrashIcon } from '@heroicons/react/24/solid';

interface ProductCardProps {
  product: Product;
  variant?: 'full' | 'compact'; // New prop
}

const ProductCard: React.FC<ProductCardProps> = ({ product, variant = 'full' }) => {
  const { addToCart, cartItems, updateQuantity, removeFromCart } = useCart();
  const itemInCart = cartItems.find(item => item.id === product.id);

  const handleAddToCart = () => {
    if (product.inventoryQuantity === undefined || product.inventoryQuantity > 0) {
      addToCart(product);
    }
  };

  const handleIncreaseQuantity = () => {
    if (itemInCart) {
      updateQuantity(product.id, itemInCart.quantity + 1);
    }
  };

  const handleDecreaseQuantity = () => {
    if (itemInCart) {
      updateQuantity(product.id, itemInCart.quantity - 1);
    }
  };

  const handleRemoveAll = () => {
    removeFromCart(product.id);
  };

  const isCompact = variant === 'compact';

  return (
    <div className={`bg-white rounded-lg shadow-lg overflow-hidden transform hover:scale-105 transition-transform duration-300 flex flex-col group ${isCompact ? 'h-full' : ''}`}>
      <Link href={`/product-detail/${product.id}`} className="block">
        <img 
          src={product.imageUrl} 
          alt={product.name} 
          className={`w-full ${isCompact ? 'h-40 sm:h-48' : 'h-48'} object-cover group-hover:opacity-90 transition-opacity`}
        />
      </Link>
      <div className={`p-3 ${isCompact ? 'sm:p-4' : 'p-4'} flex flex-col flex-grow`}>
        <Link href={`/product-detail/${product.id}`} className="block">
          <h3 
            className={`font-semibold text-gray-800 mb-1 truncate group-hover:text-purple-600 transition-colors ${isCompact ? 'text-sm sm:text-base' : 'text-lg'}`} 
            title={product.name}
          >
            {product.name}
          </h3>
        </Link>
        
        {!isCompact && (
          <>
            <p className="text-xs text-gray-500 mb-2">From: {product.storeSource}</p>
            <p className="text-gray-700 mb-2 text-sm leading-relaxed h-16 overflow-y-auto line-clamp-3">{product.description}</p>
          </>
        )}

        <div className={`mt-auto ${isCompact ? 'pt-2' : ''}`}>
          <p className={`font-bold text-purple-600 mb-3 ${isCompact ? 'text-lg sm:text-xl' : 'text-xl'}`}>
            ${product.price.toFixed(2)}
          </p>
          
          {itemInCart ? (
            <div className="flex items-center justify-between space-x-1">
              <div className="flex items-center border border-gray-300 rounded-md shadow-sm">
                <button
                  onClick={handleDecreaseQuantity}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-l-md focus:outline-none focus:ring-1 focus:ring-purple-500"
                  aria-label="Decrease quantity"
                >
                  <MinusIcon className="h-4 w-4" />
                </button>
                <span className="px-3 py-1 text-gray-800 font-medium text-sm w-10 text-center">{itemInCart.quantity}</span>
                <button
                  onClick={handleIncreaseQuantity}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-r-md focus:outline-none focus:ring-1 focus:ring-purple-500"
                  aria-label="Increase quantity"
                  disabled={product.inventoryQuantity !== undefined && itemInCart.quantity >= product.inventoryQuantity}
                >
                  <PlusIcon className="h-4 w-4" />
                </button>
              </div>
              {!isCompact && itemInCart.quantity > 5 && (
                <button
                  onClick={handleRemoveAll}
                  className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md focus:outline-none focus:ring-1 focus:ring-red-500"
                  aria-label="Remove all from cart"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              )}
            </div>
          ) : (
            <button
              onClick={handleAddToCart}
              disabled={product.inventoryQuantity === 0}
              className={`w-full bg-purple-600 text-white py-2 px-3 rounded-md hover:bg-purple-700 transition-colors flex items-center justify-center ${isCompact ? 'text-xs sm:text-sm' : 'text-sm'} disabled:bg-gray-400 disabled:cursor-not-allowed`}
              aria-label={`Add ${product.name} to cart`}
            >
              <ShoppingCartIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
              {product.inventoryQuantity === 0 ? 'Out of Stock' : (isCompact ? 'Add' : 'Add to Cart')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;