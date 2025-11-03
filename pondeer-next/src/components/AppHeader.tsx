'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLocationContext } from '@/contexts/LocationContext';
import {
  MapPinIcon, MagnifyingGlassIcon, Bars3Icon, ChevronDownIcon
} from '@heroicons/react/24/outline';
import CartIcon from './CartIcon';
import SearchBar from './SearchBar';
import { ALL_US_RADIUS_VALUE, DEFAULT_LOCATION } from '@/constants';

export default function AppHeader() {
  const { currentUser, logout } = useAuth();
  const { radius, userLocation, isLocating, enteredZipCode, openRadiusModal } = useLocationContext();
  const pathname = usePathname();
  const router = useRouter();
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const accountDropdownRef = useRef<HTMLDivElement>(null);

  const toggleAccountDropdown = () => setIsAccountDropdownOpen(prev => !prev);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (accountDropdownRef.current && !accountDropdownRef.current.contains(event.target as Node)) {
        setIsAccountDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setIsAccountDropdownOpen(false);
    router.push('/');
  };
  
  const getDeliverToText = useCallback(() => {
    if (isLocating && !userLocation && !enteredZipCode) return { line1: "Hello", line2: "Select address" };
    
    if (radius === ALL_US_RADIUS_VALUE) return { line1: "Shop", line2: "All United States" };

    if (userLocation) {
      if (enteredZipCode && userLocation.latitude === DEFAULT_LOCATION.latitude && userLocation.longitude === DEFAULT_LOCATION.longitude) {
        return { line1: `Deliver to ${enteredZipCode.substring(0,5)}`, line2: "Update location" };
      }
      if (userLocation.latitude !== DEFAULT_LOCATION.latitude || userLocation.longitude !== DEFAULT_LOCATION.longitude) {
        return { line1: "Deliver to", line2: "Your Location" };
      }
    }
    return { line1: "Deliver to", line2: "Set Location" };
  }, [userLocation, radius, isLocating, enteredZipCode]);

  const deliverToText = getDeliverToText();
  const SEARCH_FORM_ID = "app-header-search-form";

  const handleOrangeSearchSubmit = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const form = document.getElementById(SEARCH_FORM_ID) as HTMLFormElement;
    if (form) {
      const hiddenSubmit = document.createElement('input');
      hiddenSubmit.type = 'submit';
      hiddenSubmit.style.display = 'none';
      form.appendChild(hiddenSubmit);
      hiddenSubmit.click();
      form.removeChild(hiddenSubmit);
    }
  };

  return (
    <>
      <header className="bg-white text-slate-800 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-2 sm:px-4 py-2 flex items-center justify-between space-x-1 md:space-x-3">
          <Link href="/" className="text-xl sm:text-2xl md:text-3xl font-bold text-purple-600 hover:opacity-90 transition-opacity flex-shrink-0 py-1">
            Pondeer
          </Link>

          <button
            onClick={openRadiusModal}
            className="group hidden sm:flex items-center space-x-1 sm:space-x-1.5 px-1 sm:px-1.5 py-1.5 border border-transparent rounded-sm flex-shrink-0"
            title="Set your delivery location or shopping radius"
          >
            <MapPinIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-500 flex-shrink-0" />
            <div className="text-left leading-tight">
              <span className="text-xs sm:text-sm text-gray-500 block">{deliverToText.line1}</span>
              <span className="text-sm sm:text-base font-semibold text-slate-700 block -mt-0.5 transition-colors duration-1000 ease-in-out group-hover:text-purple-600">{deliverToText.line2}</span>
            </div>
          </button>

          <div className="flex-grow flex items-center min-w-0 mx-1 sm:mx-2">
            <div className="hidden md:flex bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs sm:text-sm px-2.5 sm:px-3 py-2.5 rounded-l-md border border-gray-300 border-r-0 cursor-pointer h-10 sm:h-11 items-center">
              All <ChevronDownIcon className="h-3 w-3 sm:h-4 sm:w-4 ml-1"/>
            </div>
            <div className="flex-grow min-w-0 h-10 sm:h-11">
              <SearchBar formId={SEARCH_FORM_ID} />
            </div>
            <button
              onClick={handleOrangeSearchSubmit}
              type="button"
              className="bg-orange-400 hover:bg-orange-500 text-slate-900 px-2.5 sm:px-3 py-2.5 rounded-r-md h-10 sm:h-11 flex items-center border border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-1"
              aria-label="Search"
            >
              <MagnifyingGlassIcon className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
          </div>

          <div className="flex items-center space-x-1.5 md:space-x-2.5 flex-shrink-0">
            <div ref={accountDropdownRef} className="relative">
              {currentUser ? (
                <button
                  onClick={toggleAccountDropdown}
                  className="group px-1 sm:px-1.5 py-1 border border-transparent rounded-sm text-left"
                  aria-haspopup="true"
                  aria-expanded={isAccountDropdownOpen}
                >
                  <span className="text-xs sm:text-sm text-gray-500 block">Hello, {currentUser.firstName || currentUser.email.split('@')[0]}</span>
                  <span className="text-sm sm:text-base font-semibold text-slate-700 block -mt-0.5 transition-colors duration-1000 ease-in-out group-hover:text-purple-600">
                    Account & Lists <ChevronDownIcon className="h-3 w-3 sm:h-4 sm:w-4 inline-block text-gray-500 group-hover:text-purple-600 transition-colors duration-1000 ease-in-out"/>
                  </span>
                </button>
              ) : (
                <Link href="/login" className="group px-1 sm:px-1.5 py-1 border border-transparent rounded-sm text-left">
                  <span className="text-xs sm:text-sm text-gray-500 block">Hello, Sign in</span>
                  <span className="text-sm sm:text-base font-semibold text-slate-700 block -mt-0.5 transition-colors duration-1000 ease-in-out group-hover:text-purple-600">
                    Account & Lists
                  </span>
                </Link>
              )}
              {currentUser && isAccountDropdownOpen && (
                <div className="absolute right-0 mt-1 w-60 bg-white rounded-md shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5">
                  <Link href="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onClick={() => setIsAccountDropdownOpen(false)}>Your Profile</Link>
                  {currentUser.role === 'STORE_OWNER' && (
                    <Link href="/my-store" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onClick={() => setIsAccountDropdownOpen(false)}>My Store</Link>
                  )}
                  {currentUser.role === 'ADMIN' && (
                    <Link href="/admin" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onClick={() => setIsAccountDropdownOpen(false)}>Admin Dashboard</Link>
                  )}
                  <button onClick={handleLogout} className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Sign Out</button>
                </div>
              )}
            </div>

            <Link href="/orders" className="group hidden md:block px-1 sm:px-1.5 py-1 border border-transparent rounded-sm text-left">
              <span className="text-xs sm:text-sm text-gray-500 block">Returns</span>
              <span className="text-sm sm:text-base font-semibold text-slate-700 block -mt-0.5 transition-colors duration-1000 ease-in-out group-hover:text-purple-600">
                & Orders
              </span>
            </Link>

            <div className="py-1"> 
              <CartIcon />
            </div>
          </div>
        </div>
      </header>

      <nav className="bg-gray-100 text-slate-700 py-1.5 sm:py-2 px-2 sm:px-4 border-b border-gray-200">
        <div className="container mx-auto flex items-center space-x-2 sm:space-x-3 text-sm sm:text-base overflow-x-auto scrollbar-hide">
          <Link
            href="/shop"
            className={`flex items-center px-2 sm:px-3 py-1 sm:py-1.5 rounded-sm flex-shrink-0 border transition-colors duration-200 ${
              pathname === '/shop'
                ? 'border-purple-500 text-purple-600 font-medium'
                : 'border-transparent text-slate-700 hover:text-purple-600'
            }`}
          >
            <Bars3Icon className="h-5 w-5 sm:h-6 sm:w-6 mr-1" /> All
          </Link>
          <Link 
            href="/" 
            className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-sm flex-shrink-0 border transition-colors duration-200 ${
              pathname === '/'
                ? 'border-purple-500 text-purple-600 font-medium'
                : 'border-transparent text-slate-700 hover:text-purple-600'
            }`}
          >
            Home
          </Link>
          <Link 
            href="/shop" 
            className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-sm flex-shrink-0 border transition-colors duration-200 ${
              pathname === '/shop'
                ? 'border-purple-500 text-purple-600 font-medium'
                : 'border-transparent text-slate-700 hover:text-purple-600'
            }`}
          >
            Shop
          </Link>
          {currentUser && (
            <>
              <Link 
                href="/orders" 
                className={`md:hidden px-2 sm:px-3 py-1 sm:py-1.5 rounded-sm flex-shrink-0 border transition-colors duration-200 ${
                  pathname === '/orders'
                    ? 'border-purple-500 text-purple-600 font-medium'
                    : 'border-transparent text-slate-700 hover:text-purple-600'
                }`}
              >
                Orders
              </Link>
              <Link 
                href="/profile" 
                className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-sm flex-shrink-0 border transition-colors duration-200 ${
                  pathname === '/profile'
                    ? 'border-purple-500 text-purple-600 font-medium'
                    : 'border-transparent text-slate-700 hover:text-purple-600'
                }`}
              >
                Account
              </Link>
            </>
          )}
        </div>
      </nav>
    </>
  );
}

