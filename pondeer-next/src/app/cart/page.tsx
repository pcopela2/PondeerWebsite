'use client';

import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';
import { ShoppingCartIcon, TrashIcon, PlusIcon, MinusIcon } from '@heroicons/react/24/outline';

export default function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, clearCart, totalPrice, itemCount } = useCart();

  if (itemCount === 0) {
    return (
      <div className="text-center py-10 bg-white shadow-lg rounded-lg p-8">
        <ShoppingCartIcon className="h-16 w-16 text-purple-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Your Cart is Empty</h1>
        <p className="text-gray-600 mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link
          href="/shop"
          className="inline-block bg-purple-600 text-white py-3 px-6 rounded-md hover:bg-purple-700 transition-colors text-lg font-semibold shadow-md hover:shadow-lg"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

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

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Your Shopping Cart</h1>
      
      {Object.entries(groupedByStore).map(([storeId, { storeName, items, subtotal }]) => (
        <div key={storeId} className="bg-white shadow-xl rounded-lg p-6 sm:p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
            {storeName}
          </h2>
          
          {items.map((item) => (
            <div key={item.id} className="flex flex-col sm:flex-row items-center justify-between py-6 border-b last:border-b-0">
              <div className="flex items-center space-x-4 mb-4 sm:mb-0 flex-grow">
                <Link href={`/product/${item.id}`} className="flex-shrink-0">
                  <img src={item.imageUrl} alt={item.title} className="w-24 h-24 object-cover rounded-lg shadow hover:opacity-90 transition-opacity" />
                </Link>
                <div>
                  <h2 className="text-lg font-semibold text-gray-800 hover:text-purple-600 transition-colors">
                    <Link href={`/product/${item.id}`}>{item.title}</Link>
                  </h2>
                  <p className="text-purple-600 font-semibold text-md">${item.price.toFixed(2)}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 sm:space-x-4">
                <div className="flex items-center border border-gray-300 rounded-md shadow-sm">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-l-md focus:outline-none focus:ring-1 focus:ring-purple-500"
                    aria-label="Decrease quantity"
                    disabled={item.quantity <= 1}
                  >
                    <MinusIcon className="h-5 w-5" />
                  </button>
                  <span className="px-4 py-1 text-gray-800 font-medium text-center w-12">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-r-md focus:outline-none focus:ring-1 focus:ring-purple-500"
                    aria-label="Increase quantity"
                  >
                    <PlusIcon className="h-5 w-5" />
                  </button>
                </div>
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="text-red-500 hover:text-red-700 p-2 rounded-md hover:bg-red-50 transition-colors focus:outline-none focus:ring-1 focus:ring-red-500"
                  aria-label="Remove item"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}
          
          <div className="mt-4 pt-4 border-t">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Store Subtotal:</span>
              <span className="text-lg font-bold text-purple-600">${subtotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      ))}
      
      <div className="bg-white shadow-xl rounded-lg p-6 sm:p-8">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-800">Total ({itemCount} item{itemCount > 1 ? 's' : ''}):</h3>
          <p className="text-2xl font-bold text-purple-600">${totalPrice.toFixed(2)}</p>
        </div>
        
        {Object.keys(groupedByStore).length > 1 && (
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-4">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> Your items are from {Object.keys(groupedByStore).length} different stores. 
              You'll complete a separate checkout for each store.
            </p>
          </div>
        )}
        
        <div className="flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">
          <button
            onClick={clearCart}
            className="text-gray-600 hover:text-red-600 transition-colors py-2 px-4 rounded-md border border-gray-300 hover:border-red-400 focus:outline-none focus:ring-1 focus:ring-red-500 w-full sm:w-auto"
          >
            Clear Cart
          </button>
          <Link
            href="/checkout"
            className="w-full sm:w-auto bg-purple-600 text-white text-center py-3 px-8 rounded-md hover:bg-purple-700 transition-colors text-lg font-semibold shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
