'use client';

import Link from 'next/link';
import { ShoppingCartIcon } from '@heroicons/react/24/outline';
import { useCart } from '@/contexts/CartContext';

export default function CartIcon() {
  const { itemCount } = useCart();

  return (
    <Link href="/cart" className="relative group px-1 sm:px-1.5 py-1 border border-transparent rounded-sm">
      <div className="flex items-center">
        <ShoppingCartIcon className="h-8 w-8 sm:h-9 sm:w-9 text-slate-700 group-hover:text-purple-600 transition-colors duration-300" />
        {itemCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
            {itemCount > 99 ? '99+' : itemCount}
          </span>
        )}
      </div>
      <span className="text-sm sm:text-base font-semibold text-slate-700 block -mt-0.5 group-hover:text-purple-600 transition-colors duration-300">
        Cart
      </span>
    </Link>
  );
}
