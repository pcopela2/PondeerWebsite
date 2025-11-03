'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import PageBuilder from '@/components/PageBuilder/PageBuilder';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function MyStorePageBuilder() {
  const { currentUser, isLoading } = useAuth();
  const router = useRouter();
  const [storeId, setStoreId] = useState<string | null>(null);
  const [isLoadingStore, setIsLoadingStore] = useState(true);

  useEffect(() => {
    if (!isLoading && !currentUser) {
      router.push('/login');
      return;
    }

    if (currentUser && currentUser.role !== 'ADMIN') {
      // For merchants, get their store ID
      async function getStoreId() {
        try {
          const res = await fetch('/api/merchant/me');
          if (res.ok) {
            const data = await res.json();
            if (data.data.merchant?.stores?.length > 0) {
              setStoreId(data.data.merchant.stores[0].id);
            } else {
              router.push('/my-store');
            }
          }
        } catch (error) {
          console.error('Failed to load store:', error);
          router.push('/my-store');
        } finally {
          setIsLoadingStore(false);
        }
      }

      getStoreId();
    } else if (currentUser?.role === 'ADMIN') {
      // For admins, they can build any store page
      // For now, redirect to admin page builder
      router.push('/admin/page-builder');
    }
  }, [currentUser, isLoading, router]);

  if (isLoading || isLoadingStore) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!currentUser || !storeId) {
    return null;
  }

  return (
    <div className="min-h-screen">
      <PageBuilder 
        pageType="STORE_PAGE" 
        storeId={storeId}
        onSave={() => {
          // Optionally show a success message
          console.log('Store page saved successfully');
        }}
      />
    </div>
  );
}
