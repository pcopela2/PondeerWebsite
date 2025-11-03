'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { PageSection } from '@/types';
import { TrashIcon, Bars3Icon } from '@heroicons/react/24/outline';
import SectionRenderer from './SectionRenderer';

interface PagePreviewProps {
  sections: PageSection[];
  selectedSectionId: string | null;
  onSelectSection: (id: string) => void;
  onDeleteSection: (id: string) => void;
  isPreviewMode: boolean;
}

export default function PagePreview({
  sections,
  selectedSectionId,
  onSelectSection,
  onDeleteSection,
  isPreviewMode,
}: PagePreviewProps) {
  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {sections.map((section) => (
        <SortableSection
          key={section.id}
          section={section}
          isSelected={section.id === selectedSectionId}
          onSelect={() => onSelectSection(section.id)}
          onDelete={() => onDeleteSection(section.id)}
          isPreviewMode={isPreviewMode}
        />
      ))}
    </div>
  );
}

function SortableSection({
  section,
  isSelected,
  onSelect,
  onDelete,
  isPreviewMode,
}: {
  section: PageSection;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  isPreviewMode: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: section.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative group ${isSelected && !isPreviewMode ? 'ring-2 ring-purple-500' : ''}`}
      onClick={onSelect}
    >
      {!isPreviewMode && (
        <div className="absolute top-2 right-2 z-10 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            {...attributes}
            {...listeners}
            className="p-2 bg-white rounded shadow hover:bg-gray-100"
            title="Drag to reorder"
          >
            <Bars3Icon className="h-4 w-4 text-gray-600" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-2 bg-white rounded shadow hover:bg-red-50"
            title="Delete section"
          >
            <TrashIcon className="h-4 w-4 text-red-600" />
          </button>
        </div>
      )}

      <SectionRenderer section={section} />
    </div>
  );
}
