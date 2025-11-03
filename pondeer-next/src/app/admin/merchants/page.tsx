'use client';

import { useState, useEffect } from 'react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { BuildingStorefrontIcon } from '@heroicons/react/24/outline';

export default function MerchantsPage() {
  const [merchants, setMerchants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadMerchants() {
      try {
        const res = await fetch('/api/admin/merchants');
        if (res.ok) {
          const data = await res.json();
          setMerchants(data.data.merchants || []);
        }
      } catch (error) {
        console.error('Failed to load merchants:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadMerchants();
  }, []);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center mb-8">
        <BuildingStorefrontIcon className="h-8 w-8 text-purple-600 mr-3" />
        <h1 className="text-3xl font-bold text-gray-800">Merchant Management</h1>
      </div>

      {merchants.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-600">No merchants registered yet</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Shop Domain</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Owner</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stores</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Onboarded</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {merchants.map((merchant: any) => (
                <tr key={merchant.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-800">{merchant.shopDomain}</td>
                  <td className="px-6 py-4 text-sm text-gray-800">
                    {merchant.user.email}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-800">{merchant._count.stores}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      merchant.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {merchant.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(merchant.onboardedAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

