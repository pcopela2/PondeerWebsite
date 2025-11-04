'use client';

import { useState, useEffect } from 'react';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import SectionList from './SectionList';
import PagePreview from './PagePreview';
import SectionEditor from './SectionEditor';
import DraftsList from './DraftsList';
import { PageSection, PageConfiguration, SectionType } from '@/types';
import { PlusIcon, EyeIcon, CheckIcon, DocumentIcon } from '@heroicons/react/24/outline';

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
  const [drafts, setDrafts] = useState<any[]>([]);
  const [showDraftDialog, setShowDraftDialog] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [currentConfigId, setCurrentConfigId] = useState<string | null>(null);
  const [isPublished, setIsPublished] = useState(false);
  const [publishedConfigId, setPublishedConfigId] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Load existing configuration and drafts
  useEffect(() => {
    async function loadData() {
      try {
        // For now, start with empty config (published version will be loaded by PageRenderer)
        setConfig({ sections: [], settings: {} });
        setCurrentConfigId(null);
        setIsPublished(false);
        setPublishedConfigId(null);
        setHasUnsavedChanges(false);

        // Load published config to get its ID
        const publishedParams = new URLSearchParams();
        publishedParams.append('pageType', pageType);
        publishedParams.append('loadType', 'published');
        if (storeId) {
          publishedParams.append('storeId', storeId);
        }

        const publishedRes = await fetch(`/api/page-config?${publishedParams.toString()}`);
        if (publishedRes.ok) {
          const publishedData = await publishedRes.json();
          if (publishedData.data.pageConfig?.id) {
            setPublishedConfigId(publishedData.data.pageConfig.id);
          }
        }

        // Load drafts list
        const draftsParams = new URLSearchParams();
        draftsParams.append('pageType', pageType);
        if (storeId) {
          draftsParams.append('storeId', storeId);
        }

        const draftsRes = await fetch(`/api/page-config/drafts?${draftsParams.toString()}`);
        if (draftsRes.ok) {
          const draftsData = await draftsRes.json();
          setDrafts(draftsData.data.drafts || []);
        }
      } catch (error) {
        console.error('Failed to load page data:', error);
      }
    }
    loadData();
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
      setHasUnsavedChanges(true);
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
    setHasUnsavedChanges(true);
  };

  // Update section
  const handleUpdateSection = (sectionId: string, updates: Partial<PageSection>) => {
    setConfig(prev => ({
      ...prev,
      sections: prev.sections.map(s =>
        s.id === sectionId ? { ...s, ...updates } : s
      ),
    }));
    setHasUnsavedChanges(true);
  };

  // Delete section
  const handleDeleteSection = (sectionId: string) => {
    setConfig(prev => ({
      ...prev,
      sections: prev.sections.filter(s => s.id !== sectionId),
    }));
    setSelectedSectionId(null);
    setHasUnsavedChanges(true);
  };

  // Save configuration
  const handleSave = async (publish: boolean = false, draftNameInput?: string) => {
    // Only show dialog for new drafts (when not publishing and no current draft is loaded)
    if (!publish && !draftNameInput && !currentConfigId) {
      setShowDraftDialog(true);
      return;
    }

    setIsSaving(true);
    setMessage('');

    try {
      const saveData: any = {
        pageType,
        storeId: storeId || null,
        config,
        isPublished: publish,
        isDraft: !publish,
      };

      // If we're updating an existing draft, include the draft ID
      if (!publish && currentConfigId && !draftNameInput) {
        saveData.existingDraftId = currentConfigId;
      }

      // Set draft name and title
      if (publish) {
        saveData.draftName = 'Published Version';
        saveData.title = 'Published: Homepage';
      } else {
        saveData.draftName = draftNameInput || draftName;
        saveData.title = `Draft: ${draftNameInput || draftName}`;
      }

      const res = await fetch('/api/page-config/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(saveData),
      });

      if (res.ok) {
        const responseData = await res.json();
        setMessage(publish ? 'Published successfully!' : 'Saved as draft');

            // Update current config ID if this was a new draft
            if (!publish && !currentConfigId) {
              setCurrentConfigId(responseData.data.pageConfig.id);
            }

            setShowDraftDialog(false);
            setDraftName('');
            setHasUnsavedChanges(false);
            onSave?.();

            // Refresh drafts list if we saved a draft
            if (!publish) {
              const draftsParams = new URLSearchParams();
              draftsParams.append('pageType', pageType);
              if (storeId) {
                draftsParams.append('storeId', storeId);
              }

              const draftsRes = await fetch(`/api/page-config/drafts?${draftsParams.toString()}`);
              if (draftsRes.ok) {
                const draftsData = await draftsRes.json();
                setDrafts(draftsData.data.drafts || []);
              }
            }

            // Update published status and published config ID
            if (publish) {
              setIsPublished(true);
              setPublishedConfigId(responseData.data.pageConfig.id);
            }
      } else {
        const errorData = await res.json();
        setMessage(errorData.error || 'Failed to save');
      }
    } catch (error) {
      setMessage('Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

      // Load a specific draft
      const handleLoadDraft = async (draftId: string) => {
        try {
          const res = await fetch(`/api/page-config?id=${draftId}`);
          if (res.ok) {
            const data = await res.json();
            if (data.data.pageConfig?.config) {
              setConfig(data.data.pageConfig.config);
              setCurrentConfigId(data.data.pageConfig.id);
              setIsPublished(draftId === publishedConfigId);
              setHasUnsavedChanges(false);
              setMessage(`Loaded draft: ${data.data.pageConfig.draft_name || data.data.pageConfig.title}`);
            }
          }
        } catch (error) {
          console.error('Failed to load draft:', error);
          setMessage('Failed to load draft');
        }
      };

  // Rename a draft
  const handleRenameDraft = async (draftId: string, newName: string) => {
    try {
      const res = await fetch(`/api/page-config/drafts/${draftId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draftName: newName }),
      });

      if (res.ok) {
        // Update the draft in the local state
        setDrafts(prev => prev.map(draft =>
          draft.id === draftId
            ? { ...draft, draft_name: newName }
            : draft
        ));
        setMessage('Draft renamed successfully');
      } else {
        const errorData = await res.json();
        setMessage(errorData.error || 'Failed to rename draft');
      }
    } catch (error) {
      console.error('Failed to rename draft:', error);
      setMessage('Failed to rename draft');
    }
  };

  // Delete a draft
  const handleDeleteDraft = async (draftId: string) => {
    try {
      const res = await fetch(`/api/page-config/drafts/${draftId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        // Remove the draft from local state
        setDrafts(prev => prev.filter(draft => draft.id !== draftId));
        // If we were editing this draft, clear the current config
        if (currentConfigId === draftId) {
          setConfig({ sections: [], settings: {} });
          setCurrentConfigId(null);
          setIsPublished(false);
        }
        setMessage('Draft deleted successfully');
      } else {
        const errorData = await res.json();
        setMessage(errorData.error || 'Failed to delete draft');
      }
    } catch (error) {
      console.error('Failed to delete draft:', error);
      setMessage('Failed to delete draft');
    }
  };

  const selectedSection = config.sections.find(s => s.id === selectedSectionId);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Drafts Column */}
      <div className="w-48 bg-white border-r border-gray-200 overflow-y-auto">
        <div className="p-4">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <DocumentIcon className="h-5 w-5 mr-2" />
            Drafts
          </h2>
          <button
            onClick={() => {
              setConfig({ sections: [], settings: {} });
              setCurrentConfigId(null);
              setIsPublished(false);
              setMessage('Started new draft - add sections and save when ready');
            }}
            className="w-full mb-4 px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700"
          >
            New Draft
          </button>
              <DraftsList
                drafts={drafts}
                onLoadDraft={handleLoadDraft}
                onRenameDraft={handleRenameDraft}
                onDeleteDraft={handleDeleteDraft}
                currentConfigId={currentConfigId}
                publishedConfigId={publishedConfigId}
              />
        </div>
      </div>

      {/* Add Sections Column */}
      <div className="w-64 bg-white border-r border-gray-200 overflow-y-auto">
        <div className="p-4">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Add Sections</h2>
          <SectionList onAddSection={handleAddSection} />
        </div>
      </div>

      {/* Center - Page Preview */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mb-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {pageType === 'HOME' ? 'Homepage Builder' : 'Store Page Builder'}
            </h1>
            {isPublished && (
              <p className="text-sm text-green-600 font-medium mt-1">
                ✅ Currently showing published version
              </p>
            )}
            {currentConfigId && !isPublished && (
              <p className="text-sm text-blue-600 font-medium mt-1">
                📝 Editing draft
              </p>
            )}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setIsPreviewMode(!isPreviewMode)}
              className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center"
            >
              <EyeIcon className="h-5 w-5 mr-2" />
              {isPreviewMode ? 'Edit' : 'Preview'}
            </button>
            {isPublished ? (
              // When viewing published draft, show "Publish Changes" only if there are unsaved changes
              hasUnsavedChanges && (
                <button
                  onClick={() => handleSave(true)}
                  disabled={isSaving}
                  className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-gray-400 flex items-center"
                >
                  <CheckIcon className="h-5 w-5 mr-2" />
                  Publish Changes
                </button>
              )
            ) : (
              // Normal draft editing buttons
              <>
                <button
                  onClick={() => handleSave(false)}
                  disabled={isSaving}
                  className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:bg-gray-400"
                >
                  {currentConfigId ? 'Update Draft' : 'Save Draft'}
                </button>
                <button
                  onClick={() => handleSave(true)}
                  disabled={isSaving}
                  className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-gray-400 flex items-center"
                >
                  <CheckIcon className="h-5 w-5 mr-2" />
                  Publish
                </button>
              </>
            )}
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

          {/* Draft Naming Dialog */}
          {showDraftDialog && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 w-96 max-w-md">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Create New Draft</h3>
                <p className="text-gray-600 mb-4">
                  Give your new draft a name so you can easily find it later.
                </p>
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Enter draft name..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500 mb-4"
              autoFocus
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  setShowDraftDialog(false);
                  setDraftName('');
                }}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSave(false, draftName)}
                disabled={!draftName.trim() || isSaving}
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-gray-400"
              >
                {isSaving ? 'Saving...' : 'Save Draft'}
              </button>
            </div>
          </div>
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
