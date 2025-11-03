'use client';

import { useState, useEffect } from 'react';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import SectionList from './SectionList';
import PagePreview from './PagePreview';
import SectionEditor from './SectionEditor';
import { PageSection, PageConfiguration, SectionType } from '@/types';
import { PlusIcon, EyeIcon, CheckIcon } from '@heroicons/react/24/outline';

interface PageBuilderProps {
  pageType: 'HOME' | 'STORE_PAGE';
  storeId?: string;
  onSave?: () => void;
}

export default function PageBuilder({ pageType, storeId, onSave }: PageBuilderProps) {
  const [config, setConfig] = useState<PageConfiguration>({
    sections: [],
    settings: {},
  });
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [message, setMessage] = useState('');

  // Load existing configuration
  useEffect(() => {
    async function loadConfig() {
      try {
        const params = new URLSearchParams();
        if (pageType === 'HOME') {
          params.append('pageType', 'HOME');
        } else if (storeId) {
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
      }
    }
    loadConfig();
  }, [pageType, storeId]);

  // Handle section drag and drop
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      setConfig(prev => {
        const oldIndex = prev.sections.findIndex(s => s.id === active.id);
        const newIndex = prev.sections.findIndex(s => s.id === over.id);
        
        const newSections = arrayMove(prev.sections, oldIndex, newIndex);
        return { ...prev, sections: newSections };
      });
    }
  };

  // Add new section
  const handleAddSection = (type: SectionType) => {
    const newSection: PageSection = {
      id: `section-${Date.now()}`,
      type,
      order: config.sections.length,
      settings: getDefaultSettings(type),
    } as PageSection;

    setConfig(prev => ({
      ...prev,
      sections: [...prev.sections, newSection],
    }));
    setSelectedSectionId(newSection.id);
  };

  // Update section
  const handleUpdateSection = (sectionId: string, updates: Partial<PageSection>) => {
    setConfig(prev => ({
      ...prev,
      sections: prev.sections.map(s =>
        s.id === sectionId ? { ...s, ...updates } : s
      ),
    }));
  };

  // Delete section
  const handleDeleteSection = (sectionId: string) => {
    setConfig(prev => ({
      ...prev,
      sections: prev.sections.filter(s => s.id !== sectionId),
    }));
    setSelectedSectionId(null);
  };

  // Save configuration
  const handleSave = async (publish: boolean = false) => {
    setIsSaving(true);
    setMessage('');

    try {
      const res = await fetch('/api/page-config/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageType,
          storeId: storeId || null,
          config,
          isPublished: publish,
        }),
      });

      if (res.ok) {
        setMessage(publish ? 'Published successfully!' : 'Saved as draft');
        onSave?.();
      } else {
        setMessage('Failed to save');
      }
    } catch (error) {
      setMessage('Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

  const selectedSection = config.sections.find(s => s.id === selectedSectionId);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Left Sidebar - Section Types */}
      <div className="w-64 bg-white border-r border-gray-200 overflow-y-auto">
        <div className="p-4">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Add Sections</h2>
          <SectionList onAddSection={handleAddSection} />
        </div>
      </div>

      {/* Center - Page Preview */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mb-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">
            {pageType === 'HOME' ? 'Homepage Builder' : 'Store Page Builder'}
          </h1>
          <div className="flex space-x-2">
            <button
              onClick={() => setIsPreviewMode(!isPreviewMode)}
              className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center"
            >
              <EyeIcon className="h-5 w-5 mr-2" />
              {isPreviewMode ? 'Edit' : 'Preview'}
            </button>
            <button
              onClick={() => handleSave(false)}
              disabled={isSaving}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:bg-gray-400"
            >
              Save Draft
            </button>
            <button
              onClick={() => handleSave(true)}
              disabled={isSaving}
              className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-gray-400 flex items-center"
            >
              <CheckIcon className="h-5 w-5 mr-2" />
              Publish
            </button>
          </div>
        </div>

        {message && (
          <div className={`mb-4 p-3 rounded ${message.includes('success') || message.includes('Published') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
            {message}
          </div>
        )}

        <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={config.sections.map(s => s.id)} strategy={verticalListSortingStrategy}>
            <PagePreview
              sections={config.sections}
              selectedSectionId={selectedSectionId}
              onSelectSection={setSelectedSectionId}
              onDeleteSection={handleDeleteSection}
              isPreviewMode={isPreviewMode}
            />
          </SortableContext>
        </DndContext>

        {config.sections.length === 0 && (
          <div className="text-center py-20 bg-white rounded-lg">
            <PlusIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Add sections from the left sidebar to start building your page</p>
          </div>
        )}
      </div>

      {/* Right Sidebar - Section Editor */}
      {selectedSection && !isPreviewMode && (
        <div className="w-80 bg-white border-l border-gray-200 overflow-y-auto">
          <SectionEditor
            section={selectedSection}
            onUpdate={(updates) => handleUpdateSection(selectedSection.id, updates)}
            onClose={() => setSelectedSectionId(null)}
            storeId={storeId}
          />
        </div>
      )}
    </div>
  );
}

// Helper function to get default settings for each section type
function getDefaultSettings(type: SectionType): any {
  const defaults: Record<SectionType, any> = {
    hero_banner: {
      title: 'Welcome to Our Store',
      subtitle: 'Discover amazing products',
      alignment: 'center',
      height: 'medium',
    },
    product_grid: {
      title: 'Featured Products',
      productIds: [],
      columns: 4,
      showPrice: true,
      showAddToCart: true,
    },
    product_carousel: {
      title: 'Popular Products',
      productIds: [],
      autoplay: true,
      autoplaySpeed: 3000,
    },
    text_block: {
      content: '<p>Your text here...</p>',
      alignment: 'left',
      padding: 'medium',
    },
    image_gallery: {
      images: [],
      columns: 3,
      aspectRatio: '4:3',
    },
    category_showcase: {
      title: 'Shop by Category',
      categories: [],
      layout: 'grid',
    },
    testimonials: {
      title: 'What Our Customers Say',
      testimonials: [],
      layout: 'grid',
    },
    cta_block: {
      title: 'Ready to get started?',
      buttonText: 'Shop Now',
      buttonLink: '/shop',
    },
  };

  return defaults[type] || {};
}
