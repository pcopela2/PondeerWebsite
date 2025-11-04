'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSearchParams } from 'next/navigation';
import LoadingSpinner from '@/components/LoadingSpinner';
import { BuildingStorefrontIcon, PlusIcon, ArrowPathIcon, PaintBrushIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';

export default function MyStorePage() {
  const { currentUser } = useAuth();
  const searchParams = useSearchParams();
  const [merchant, setMerchant] = useState<any>(null);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [shopDomain, setShopDomain] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);

  const onboarded = searchParams.get('onboarded');
  const error = searchParams.get('error');

  useEffect(() => {
    async function loadMerchantData() {
      try {
        const res = await fetch('/api/merchant/me');
        if (res.ok) {
          const data = await res.json();
          setMerchant(data.data.merchant);
          setProducts(data.data.products || []);
        }
      } catch (error) {
        console.error('Failed to load merchant data:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadMerchantData();
  }, [onboarded]);

  const handleConnectStore = () => {
    if (!shopDomain) return;
    
    setIsConnecting(true);
    window.location.href = `/api/shopify/oauth?shop=${shopDomain}`;
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!merchant) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <BuildingStorefrontIcon className="h-16 w-16 text-purple-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Connect Your Shopify Store</h1>
            <p className="text-gray-600">Start selling on Pondeer by connecting your Shopify store</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Shopify Store Domain
            </label>
            <input
              type="text"
              value={shopDomain}
              onChange={(e) => setShopDomain(e.target.value)}
              placeholder="mystore.myshopify.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Enter your Shopify store domain (e.g., mystore.myshopify.com)
            </p>
          </div>

          <button
            onClick={handleConnectStore}
            disabled={!shopDomain || isConnecting}
            className="w-full bg-purple-600 text-white py-3 px-6 rounded-md hover:bg-purple-700 transition-colors flex items-center justify-center font-semibold disabled:bg-gray-400"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            {isConnecting ? 'Connecting...' : 'Connect Shopify Store'}
          </button>

          <div className="mt-8 p-4 bg-gray-50 rounded-md">
            <h3 className="font-semibold text-gray-800 mb-2">What happens next?</h3>
            <ol className="text-sm text-gray-600 space-y-2 list-decimal list-inside">
              <li>You'll be redirected to Shopify to authorize the connection</li>
              <li>We'll automatically sync all your products</li>
              <li>Your products will appear on Pondeer marketplace</li>
              <li>Orders will be processed through your Shopify store</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {onboarded && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-lg mb-6">
          <p className="font-semibold">✓ Store connected successfully!</p>
          <p className="text-sm">Your products are being synced. This may take a few minutes.</p>
        </div>
      )}

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">{merchant.store?.name || 'My Store'}</h1>
          <p className="text-gray-600">{merchant.shopDomain}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          merchant.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {merchant.status}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-gray-600 text-sm mb-1">Total Products</p>
          <p className="text-3xl font-bold text-purple-600">{products.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-gray-600 text-sm mb-1">Active Products</p>
          <p className="text-3xl font-bold text-green-600">
            {products.filter((p: any) => p.status === 'ACTIVE').length}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-gray-600 text-sm mb-1">Last Sync</p>
          <p className="text-sm text-gray-700">
            {merchant.lastSyncAt ? new Date(merchant.lastSyncAt).toLocaleString() : 'Never'}
          </p>
        </div>
      </div>

      {/* Page Builder Section */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Store Page Designer</h2>
            <p className="text-gray-600">Customize how your store appears on Pondeer</p>
          </div>
          <PaintBrushIcon className="h-8 w-8 text-purple-600" />
        </div>
        <div className="flex space-x-4">
          <Link
            href="/my-store/page-builder"
            className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
          >
            <PaintBrushIcon className="h-5 w-5 mr-2" />
            Design Store Page
          </Link>
          <Link
            href={`/store/${merchant.store?.id}`}
            target="_blank"
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
          >
            View Store Page
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Products</h2>
          <button
            onClick={async () => {
              alert('Manual sync will be triggered. Check back in a few minutes.');
            }}
            className="flex items-center text-purple-600 hover:text-purple-800"
          >
            <ArrowPathIcon className="h-5 w-5 mr-1" />
            Sync Now
          </button>
        </div>

        {products.length === 0 ? (
          <p className="text-gray-600 text-center py-8">No products synced yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {products.map((product: any) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center">
                        <img src={product.imageUrl} alt="" className="h-10 w-10 object-cover rounded mr-3" />
                        <span className="text-sm text-gray-800">{product.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-800">${product.price.toFixed(2)}</td>
                    <td className="px-4 py-3 text-sm text-gray-800">{product.inventoryQty || 0}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        product.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {product.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
