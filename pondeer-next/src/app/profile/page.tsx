"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { UserCircleIcon, ArrowLeftOnRectangleIcon } from '@heroicons/react/24/solid'; // Adjusted icons
import LoadingSpinner from '../../components/LoadingSpinner';

const ProfilePage: React.FC = () => {
  const { currentUser, isLoading: authLoading, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/'); // Redirect to home after logout
  };

  if (authLoading) {
    return <LoadingSpinner />;
  }

  if (!currentUser) {
    router.push('/login');
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-10">
      {/* User Profile Section */}
      <section className="bg-white shadow-xl rounded-lg p-6 sm:p-8">
        <div className="flex flex-col items-center sm:flex-row sm:items-start">
          <UserCircleIcon className="h-24 w-24 sm:h-32 sm:w-32 text-purple-500 mb-6 sm:mb-0 sm:mr-8 flex-shrink-0" />
          <div className="text-center sm:text-left">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">
              {currentUser.firstName || currentUser.email.split('@')[0]}'s Profile
            </h1>
            <p className="text-gray-600 text-lg">Manage your account details.</p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-50 p-4 rounded-md shadow-sm">
            <p className="text-sm font-medium text-gray-500">Email Address</p>
            <p className="text-lg text-gray-900 break-all">{currentUser.email}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-md shadow-sm">
            <p className="text-sm font-medium text-gray-500">Role</p>
            <p className="text-lg text-gray-900 capitalize">{currentUser.role.replace('_', ' ')}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-md shadow-sm md:col-span-2">
            <p className="text-sm font-medium text-gray-500">User ID</p>
            <p className="text-md text-gray-700 break-all">{currentUser.id}</p>
          </div>
        </div>
        <div className="mt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            <button 
                className="text-sm text-purple-600 hover:text-purple-800 font-medium disabled:text-gray-400 order-2 sm:order-1" 
                disabled
            >
                Edit Profile (Coming Soon)
            </button>
            <button
                onClick={handleLogout}
                className="w-full sm:w-auto bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-md transition-colors flex items-center justify-center order-1 sm:order-2"
                aria-label="Logout"
            >
                <ArrowLeftOnRectangleIcon className="h-5 w-5 mr-2" />
                Logout
            </button>
        </div>
      </section>
      
      <div className="mt-10 text-center">
        <p className="text-sm text-gray-500">
            Additional profile settings like password change and address management would be available in a full application.
        </p>
      </div>
    </div>
  );
};

export default ProfilePage;