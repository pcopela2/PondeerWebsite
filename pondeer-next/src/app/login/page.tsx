'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Make the API call directly to get detailed error messages
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        // Login successful - update auth context and redirect
        await login(email, password);
        const from = searchParams.get('from') || '/shop';
        router.push(from);
      } else {
        // Show the specific error message from the API
        setError(data.error || 'Invalid email or password');
        setIsLoading(false);
      }
    } catch (error) {
      // Network error or other issue
      setError('Failed to connect to server. Please try again.');
      setIsLoading(false);
      console.error('Login error:', error);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">Sign In</h1>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email
                  </label>
                    <input
              id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    />
                </div>

                <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
                  </label>
                    <input
                      id="password"
              type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
            />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
            className="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 transition-colors disabled:bg-gray-400"
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          Don't have an account?{' '}
          <Link href="/register" className="text-purple-600 hover:text-purple-800 font-medium">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
