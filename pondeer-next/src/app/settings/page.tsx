"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useStores } from '../../contexts/StoreContext';
import StoreForm from '../../components/StoreForm';
import { TrashIcon } from '@heroicons/react/24/outline';

const SettingsPage: React.FC = () => {
  const { stores, removeStore } = useStores();
  const { currentUser } = useAuth(); 

  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-gray-800">Platform Settings</h1>
      
      <div className="bg-white shadow-lg rounded-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-700 mb-6">Connected Stores</h2>
        {stores.length === 0 ? (
          <p className="text-gray-500">No stores connected. {isAdmin ? "Add a platform store below." : "No stores are currently configured."}</p>
        ) : (
          <ul className="space-y-4">
            {stores.map((store) => (
              <li
                key={store.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-md border border-gray-200"
              >
                <div>
                  <p className="font-semibold text-gray-700">{store.name} {store.ownerId && store.ownerId !== currentUser?.id && <span className="text-xs text-blue-500">(User Owned)</span>}
                  {store.ownerId && store.ownerId === currentUser?.id && <span className="text-xs text-green-500">(My Store)</span>}
                  {!store.ownerId && <span className="text-xs text-purple-500">(Platform Store)</span>}
                  </p>
                  <p className="text-sm text-gray-500">ID: {store.id}</p>
                  <p className="text-sm text-gray-500">URL: {store.mockApiUrl}</p>
                  <p className="text-sm text-gray-500">Key: {store.mockApiKey}</p>
                </div>
                {isAdmin && (
                  <button
                    onClick={() => removeStore(store.id)}
                    className="text-red-500 hover:text-red-700 p-2 rounded-md hover:bg-red-100 transition-colors"
                    aria-label={`Remove ${store.name}`}
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {isAdmin ? (
        <div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Add New Platform Store</h3>
            <StoreForm />
        </div>
      ) : (
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-md">
          <p className="text-sm text-blue-700">
            Platform store management is available for administrators only. Store owners manage their stores via the "My Store" page.
          </p>
        </div>
      )}
      
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md mt-8">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-yellow-700">
              <strong>Note:</strong> Store connections are simulated. API URLs and Keys are for demonstration purposes only and are not used for actual API calls. Adding or removing stores will re-fetch mock product data.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};

export default SettingsPage;