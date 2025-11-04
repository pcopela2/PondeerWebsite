'use client';

import { useState, useEffect } from 'react';
import { PageConfiguration } from '@/types';
import SectionRenderer from './PageBuilder/SectionRenderer';

interface PageRendererProps {
  pageType: 'HOME' | 'STORE_PAGE';
  storeId?: string;
  fallbackContent?: React.ReactNode;
}

export default function PageRenderer({ pageType, storeId, fallbackContent }: PageRendererProps) {
  const [config, setConfig] = useState<PageConfiguration | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadConfig() {
      try {
        const params = new URLSearchParams();
        params.append('pageType', pageType);
        params.append('loadType', 'published'); // Load published version by default
        if (storeId) {
          params.append('storeId', storeId);
        }

        const res = await fetch(`/api/page-config?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          if (data.data.pageConfig?.config) {
            setConfig(data.data.pageConfig.config);
          }
        }
      } catch (error) {
        console.error('Failed to load page config:', error);
      } finally {
        setIsLoading(false);
      }
    }

    loadConfig();
  }, [pageType, storeId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!config || config.sections.length === 0) {
    return fallbackContent || (
      <div className="text-center py-20">
        <p className="text-gray-600">No custom page content available</p>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen"
      style={{
        backgroundColor: config.settings.backgroundColor || '#ffffff',
        fontFamily: config.settings.fontFamily || undefined,
      }}
    >
      <div className={config.settings.maxWidth === 'full' ? 'w-full' : 'container mx-auto'}>
        {config.sections.map((section) => (
          <SectionRenderer key={section.id} section={section} />
        ))}
      </div>
    </div>
  );
}
