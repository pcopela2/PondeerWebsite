'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import PageBuilder from '@/components/PageBuilder/PageBuilder';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function AdminPageBuilder() {
  const { currentUser, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && (!currentUser || currentUser.role !== 'ADMIN')) {
      router.push('/login');
    }
  }, [currentUser, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!currentUser || currentUser.role !== 'ADMIN') {
    return null;
  }

  return (
    <div className="min-h-screen">
      <PageBuilder 
        pageType="HOME" 
        onSave={() => {
          // Optionally show a success message or redirect
          console.log('Homepage saved successfully');
        }}
      />
    </div>
  );
}
