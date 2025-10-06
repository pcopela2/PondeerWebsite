
import React, { useState } from 'react';
import { StoreConfig } from '../types';
import { useStores } from '../contexts/StoreContext';

const StoreForm: React.FC = () => {
  const { addStore } = useStores();
  const [name, setName] = useState('');
  const [mockApiUrl, setMockApiUrl] = useState('');
  const [mockApiKey, setMockApiKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
        alert("Store name is required.");
        return;
    }
    const newStore: StoreConfig = {
      id: `store-${Date.now().toString()}`, // Simple unique ID
      name,
      mockApiUrl: mockApiUrl || `https://mock-${name.toLowerCase().replace(/\s+/g, '-')}.example.com/api`,
      mockApiKey: mockApiKey || `mock_key_${Date.now().toString().slice(-4)}`
    };
    addStore(newStore);
    setName('');
    setMockApiUrl('');
    setMockApiKey('');
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-4">
      <h3 className="text-xl font-semibold text-gray-700 mb-4">Add New Store (Simulated)</h3>
      <div>
        <label htmlFor="storeName" className="block text-sm font-medium text-gray-700">Store Name*</label>
        <input
          type="text"
          id="storeName"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
        />
      </div>
      <div>
        <label htmlFor="mockApiUrl" className="block text-sm font-medium text-gray-700">Mock API URL (Optional)</label>
        <input
          type="text"
          id="mockApiUrl"
          value={mockApiUrl}
          onChange={(e) => setMockApiUrl(e.target.value)}
          placeholder="e.g., https://my-store.example.com/api"
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
        />
      </div>
      <div>
        <label htmlFor="mockApiKey" className="block text-sm font-medium text-gray-700">Mock API Key (Optional)</label>
        <input
          type="text"
          id="mockApiKey"
          value={mockApiKey}
          onChange={(e) => setMockApiKey(e.target.value)}
          placeholder="e.g., mock_api_key_xyz"
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
        />
      </div>
      <button
        type="submit"
        className="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors"
      >
        Add Store
      </button>
    </form>
  );
};

export default StoreForm;
    