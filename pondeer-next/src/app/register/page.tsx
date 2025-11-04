'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { UserIcon, BuildingStorefrontIcon } from '@heroicons/react/24/outline';

type AccountType = 'USER' | 'STORE_OWNER';

export default function RegisterPage() {
  const [accountType, setAccountType] = useState<AccountType>('USER');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [storeDescription, setStoreDescription] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Validation
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      setIsLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    if (accountType === 'STORE_OWNER' && !storeName.trim()) {
      setError('Store name is required for store owners');
      setIsLoading(false);
      return;
    }

    try {
      // Make the API call directly to get detailed error messages
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email, 
          password, 
          firstName, 
          lastName, 
          role: accountType 
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        // Registration successful - update auth context and redirect
        await register(email, password, firstName, lastName, accountType);
        // If store owner, redirect to store setup
        if (accountType === 'STORE_OWNER') {
          router.push('/my-store?welcome=true');
        } else {
          router.push('/shop');
        }
      } else {
        // Show the specific error message from the API
        setError(data.error || 'Registration failed. Please try again.');
        setIsLoading(false);
      }
    } catch (error) {
      // Network error or other issue
      setError('Failed to connect to server. Please try again.');
      setIsLoading(false);
      console.error('Registration error:', error);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-2xl w-full">
        <h1 className="text-3xl font-bold text-gray-800 mb-2 text-center">Create Account</h1>
        <p className="text-gray-600 text-center mb-6">Join Pondeer as a customer or store owner</p>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Account Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              I want to:
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setAccountType('USER')}
                className={`p-4 border-2 rounded-lg transition-all ${
                  accountType === 'USER'
                    ? 'border-purple-600 bg-purple-50'
                    : 'border-gray-200 hover:border-purple-300'
                }`}
              >
                <UserIcon className={`h-8 w-8 mx-auto mb-2 ${accountType === 'USER' ? 'text-purple-600' : 'text-gray-400'}`} />
                <p className={`font-medium ${accountType === 'USER' ? 'text-purple-900' : 'text-gray-700'}`}>
                  Shop Products
                </p>
                <p className="text-xs text-gray-500 mt-1">Browse and buy from local stores</p>
              </button>

              <button
                type="button"
                onClick={() => setAccountType('STORE_OWNER')}
                className={`p-4 border-2 rounded-lg transition-all ${
                  accountType === 'STORE_OWNER'
                    ? 'border-purple-600 bg-purple-50'
                    : 'border-gray-200 hover:border-purple-300'
                }`}
              >
                <BuildingStorefrontIcon className={`h-8 w-8 mx-auto mb-2 ${accountType === 'STORE_OWNER' ? 'text-purple-600' : 'text-gray-400'}`} />
                <p className={`font-medium ${accountType === 'STORE_OWNER' ? 'text-purple-900' : 'text-gray-700'}`}>
                  Sell Products
                </p>
                <p className="text-xs text-gray-500 mt-1">Connect your store and start selling</p>
              </button>
            </div>
          </div>

          {/* Personal Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                First Name
              </label>
              <input
                id="firstName"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              />
            </div>

            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                Last Name
              </label>
              <input
                id="lastName"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              placeholder="your@email.com"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                placeholder="Min. 8 characters"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                Confirm Password <span className="text-red-500">*</span>
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                placeholder="Confirm password"
              />
            </div>
          </div>

          {/* Store Owner Specific Fields */}
          {accountType === 'STORE_OWNER' && (
            <div className="border-t border-gray-200 pt-6 space-y-4">
              <h3 className="text-lg font-semibold text-gray-800">Store Information</h3>
              
              <div>
                <label htmlFor="storeName" className="block text-sm font-medium text-gray-700 mb-1">
                  Store Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="storeName"
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  required={accountType === 'STORE_OWNER'}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  placeholder="Your Store Name"
                />
              </div>

              <div>
                <label htmlFor="storeDescription" className="block text-sm font-medium text-gray-700 mb-1">
                  Store Description (Optional)
                </label>
                <textarea
                  id="storeDescription"
                  value={storeDescription}
                  onChange={(e) => setStoreDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  placeholder="Tell customers about your store..."
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> After registration, you'll be able to connect your Shopify store to import products automatically.
                </p>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-purple-600 text-white py-3 px-4 rounded-md hover:bg-purple-700 transition-colors disabled:bg-gray-400 font-medium text-lg"
          >
            {isLoading ? 'Creating account...' : accountType === 'STORE_OWNER' ? 'Create Store Account' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link href="/login" className="text-purple-600 hover:text-purple-800 font-medium">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
