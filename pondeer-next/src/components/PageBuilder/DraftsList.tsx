'use client';

import { DocumentIcon, ClockIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

interface Draft {
  id: string;
  draft_name: string;
  title: string;
  created_at: string;
  updated_at: string;
}

interface DraftsListProps {
  drafts: Draft[];
  onLoadDraft: (draftId: string) => void;
  onRenameDraft: (draftId: string, newName: string) => void;
  onDeleteDraft: (draftId: string) => void;
  currentConfigId: string | null;
  publishedConfigId: string | null;
}

export default function DraftsList({ drafts, onLoadDraft, onRenameDraft, onDeleteDraft, currentConfigId, publishedConfigId }: DraftsListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (drafts.length === 0) {
    return (
      <div className="text-center py-4 text-gray-500">
        <DocumentIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No drafts yet</p>
        <p className="text-xs mt-1">Save drafts to organize your work</p>
      </div>
    );
  }

  const handleRename = (draftId: string, currentName: string) => {
    setEditingId(draftId);
    setEditName(currentName);
  };

  const handleSaveRename = async (draftId: string) => {
    if (editName.trim() && editName.trim() !== drafts.find(d => d.id === draftId)?.draft_name) {
      await onRenameDraft(draftId, editName.trim());
    }
    setEditingId(null);
    setEditName('');
  };

  const handleDelete = async (draftId: string) => {
    if (confirm('Are you sure you want to delete this draft? This action cannot be undone.')) {
      await onDeleteDraft(draftId);
    }
  };

  return (
    <div className="space-y-2">
      {drafts.map((draft) => (
        <div
          key={draft.id}
          className={`p-3 border rounded-md transition-colors relative ${
            publishedConfigId === draft.id
              ? 'border-purple-500 bg-purple-50'
              : currentConfigId === draft.id
              ? 'border-purple-500 bg-purple-50'
              : 'border-gray-200 hover:border-purple-300 hover:bg-gray-50'
          }`}
        >
          {publishedConfigId === draft.id && (
            <div className="absolute -top-2.5 left-3 bg-purple-600 text-white text-xs font-bold px-2 py-0.5 rounded-sm uppercase tracking-wide">
              Published
            </div>
          )}
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0" onClick={() => !editingId && onLoadDraft(draft.id)}>
              {editingId === draft.id ? (
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveRename(draft.id);
                    if (e.key === 'Escape') {
                      setEditingId(null);
                      setEditName('');
                    }
                  }}
                  onBlur={() => handleSaveRename(draft.id)}
                  className="w-full text-sm font-medium text-gray-900 border border-purple-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  autoFocus
                />
              ) : (
                <h4 className="text-sm font-medium text-gray-900 truncate cursor-pointer">
                  {draft.draft_name || draft.title}
                </h4>
              )}
              <div className="flex items-center mt-1 text-xs text-gray-500">
                <ClockIcon className="h-3 w-3 mr-1" />
                {formatDate(draft.updated_at)}
              </div>
            </div>
            <div className="flex items-center space-x-1 ml-2">
              {editingId === draft.id ? (
                <button
                  onClick={() => handleSaveRename(draft.id)}
                  className="p-1 text-green-600 hover:text-green-800"
                  title="Save rename"
                >
                  ✓
                </button>
              ) : (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRename(draft.id, draft.draft_name || draft.title);
                    }}
                    className="p-1 text-gray-400 hover:text-gray-600"
                    title="Rename draft"
                  >
                    <PencilIcon className="h-3 w-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(draft.id);
                    }}
                    className="p-1 text-gray-400 hover:text-red-600"
                    title="Delete draft"
                  >
                    <TrashIcon className="h-3 w-3" />
                  </button>
                </>
              )}
              {currentConfigId === draft.id && (
                <div className="w-2 h-2 bg-purple-500 rounded-full" title="Currently loaded"></div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
