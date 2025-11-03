'use client';

import { useState, useEffect } from 'react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { BellAlertIcon } from '@heroicons/react/24/outline';

export default function WebhooksPage() {
  const [webhooks, setWebhooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedWebhook, setSelectedWebhook] = useState<any>(null);

  useEffect(() => {
    async function loadWebhooks() {
      try {
        const res = await fetch('/api/admin/webhooks?limit=100');
        if (res.ok) {
          const data = await res.json();
          setWebhooks(data.data.webhooks || []);
        }
      } catch (error) {
        console.error('Failed to load webhooks:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadWebhooks();
  }, []);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center mb-8">
        <BellAlertIcon className="h-8 w-8 text-purple-600 mr-3" />
        <h1 className="text-3xl font-bold text-gray-800">Webhook Logs</h1>
      </div>

      {webhooks.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-600">No webhooks received yet</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Timestamp</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Shop</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Topic</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {webhooks.map((webhook: any) => (
                  <tr key={webhook.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(webhook.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-800">{webhook.merchant.shopDomain}</td>
                    <td className="px-6 py-4 text-sm text-gray-800">{webhook.topic}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        webhook.processed ? 'bg-green-100 text-green-800' : 
                        webhook.error ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {webhook.processed ? 'Success' : webhook.error ? 'Failed' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => setSelectedWebhook(webhook)}
                        className="text-purple-600 hover:text-purple-800 text-sm font-medium"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedWebhook && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-800">Webhook Details</h2>
              <button
                onClick={() => setSelectedWebhook(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Topic</p>
                <p className="text-gray-800">{selectedWebhook.topic}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700">Shop</p>
                <p className="text-gray-800">{selectedWebhook.merchant.shopDomain}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700">Status</p>
                <p className="text-gray-800">
                  {selectedWebhook.processed ? 'Processed' : selectedWebhook.error ? 'Failed' : 'Pending'}
                </p>
              </div>

              {selectedWebhook.error && (
                <div>
                  <p className="text-sm font-medium text-gray-700">Error</p>
                  <p className="text-red-600 text-sm">{selectedWebhook.error}</p>
                </div>
              )}

              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Payload</p>
                <pre className="bg-gray-50 p-4 rounded text-xs overflow-x-auto">
                  {JSON.stringify(selectedWebhook.payload, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

