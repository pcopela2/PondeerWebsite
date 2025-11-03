'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import LoadingSpinner from '@/components/LoadingSpinner';
import Link from 'next/link';
import { 
  BuildingStorefrontIcon, 
  CubeIcon, 
  UserGroupIcon, 
  BellAlertIcon,
  ArrowPathIcon,
  PaintBrushIcon
} from '@heroicons/react/24/outline';

export default function AdminDashboard() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [merchants, setMerchants] = useState([]);
  const [recentWebhooks, setRecentWebhooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (currentUser && currentUser.role !== 'ADMIN') {
      router.push('/');
      return;
    }

    async function loadAdminData() {
      try {
        const [statsRes, merchantsRes, webhooksRes] = await Promise.all([
          fetch('/api/admin/stats'),
          fetch('/api/admin/merchants'),
          fetch('/api/admin/webhooks?limit=10'),
        ]);

        if (statsRes.ok) {
          const data = await statsRes.json();
          setStats(data.data);
        }

        if (merchantsRes.ok) {
          const data = await merchantsRes.json();
          setMerchants(data.data.merchants || []);
        }

        if (webhooksRes.ok) {
          const data = await webhooksRes.json();
          setRecentWebhooks(data.data.webhooks || []);
        }
      } catch (error) {
        console.error('Failed to load admin data:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadAdminData();
  }, [currentUser, router]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-2">
            <BuildingStorefrontIcon className="h-8 w-8 text-purple-600" />
            <span className="text-3xl font-bold text-gray-800">{stats?.totalMerchants || 0}</span>
          </div>
          <p className="text-gray-600">Total Merchants</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-2">
            <CubeIcon className="h-8 w-8 text-blue-600" />
            <span className="text-3xl font-bold text-gray-800">{stats?.totalProducts || 0}</span>
          </div>
          <p className="text-gray-600">Total Products</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-2">
            <UserGroupIcon className="h-8 w-8 text-green-600" />
            <span className="text-3xl font-bold text-gray-800">{stats?.totalUsers || 0}</span>
          </div>
          <p className="text-gray-600">Total Users</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-2">
            <BellAlertIcon className="h-8 w-8 text-orange-600" />
            <span className="text-3xl font-bold text-gray-800">{stats?.failedWebhooks || 0}</span>
          </div>
          <p className="text-gray-600">Failed Webhooks</p>
        </div>
      </div>

      {/* Page Builder Section */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">Page Builder</h2>
          <PaintBrushIcon className="h-6 w-6 text-purple-600" />
        </div>
        <p className="text-gray-600 mb-4">Customize the homepage and manage store pages</p>
        <Link
          href="/admin/page-builder"
          className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
        >
          <PaintBrushIcon className="h-5 w-5 mr-2" />
          Customize Homepage
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Merchants</h2>
            <Link href="/admin/merchants" className="text-purple-600 hover:text-purple-800 text-sm font-medium">
              View All
            </Link>
          </div>

          {merchants.length === 0 ? (
            <p className="text-gray-600 text-center py-4">No merchants yet</p>
          ) : (
            <div className="space-y-3">
              {merchants.slice(0, 5).map((merchant: any) => (
                <div key={merchant.id} className="flex justify-between items-center p-3 border border-gray-200 rounded-md">
                  <div>
                    <p className="font-medium text-gray-800">{merchant.shopDomain}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(merchant.onboardedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    merchant.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {merchant.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Recent Webhooks</h2>
            <Link href="/admin/webhooks" className="text-purple-600 hover:text-purple-800 text-sm font-medium">
              View All
            </Link>
          </div>

          {recentWebhooks.length === 0 ? (
            <p className="text-gray-600 text-center py-4">No webhooks received yet</p>
          ) : (
            <div className="space-y-3">
              {recentWebhooks.map((webhook: any) => (
                <div key={webhook.id} className="p-3 border border-gray-200 rounded-md">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-medium text-sm text-gray-800">{webhook.topic}</p>
                    <span className={`px-2 py-0.5 text-xs rounded-full ${
                      webhook.processed ? 'bg-green-100 text-green-800' : 
                      webhook.error ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {webhook.processed ? 'Success' : webhook.error ? 'Failed' : 'Pending'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    {new Date(webhook.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

