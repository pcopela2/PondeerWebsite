'use client';

import { useState } from 'react';
import { PageSection } from '@/types';
import { XMarkIcon } from '@heroicons/react/24/outline';
import HeroBannerEditor from './editors/HeroBannerEditor';
import ProductGridEditor from './editors/ProductGridEditor';
import ProductCarouselEditor from './editors/ProductCarouselEditor';
import TextBlockEditor from './editors/TextBlockEditor';
import ImageGalleryEditor from './editors/ImageGalleryEditor';
import CategoryShowcaseEditor from './editors/CategoryShowcaseEditor';
import TestimonialsEditor from './editors/TestimonialsEditor';
import CTABlockEditor from './editors/CTABlockEditor';

interface SectionEditorProps {
  section: PageSection;
  onUpdate: (updates: Partial<PageSection>) => void;
  onClose: () => void;
  storeId?: string;
}

export default function SectionEditor({ section, onUpdate, onClose, storeId }: SectionEditorProps) {
  const [isOpen, setIsOpen] = useState(true);

  const handleClose = () => {
    setIsOpen(false);
    setTimeout(onClose, 150); // Allow animation to complete
  };

  if (!isOpen) return null;

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-200 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">
          Edit {section.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
        </h3>
        <button
          onClick={handleClose}
          className="p-1 hover:bg-gray-100 rounded"
        >
          <XMarkIcon className="h-5 w-5 text-gray-500" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {section.type === 'hero_banner' && (
          <HeroBannerEditor section={section} onUpdate={onUpdate} />
        )}
        {section.type === 'product_grid' && (
          <ProductGridEditor section={section} onUpdate={onUpdate} storeId={storeId} />
        )}
        {section.type === 'product_carousel' && (
          <ProductCarouselEditor section={section} onUpdate={onUpdate} storeId={storeId} />
        )}
        {section.type === 'text_block' && (
          <TextBlockEditor section={section} onUpdate={onUpdate} />
        )}
        {section.type === 'image_gallery' && (
          <ImageGalleryEditor section={section} onUpdate={onUpdate} />
        )}
        {section.type === 'category_showcase' && (
          <CategoryShowcaseEditor section={section} onUpdate={onUpdate} />
        )}
        {section.type === 'testimonials' && (
          <TestimonialsEditor section={section} onUpdate={onUpdate} />
        )}
        {section.type === 'cta_block' && (
          <CTABlockEditor section={section} onUpdate={onUpdate} />
        )}
      </div>
    </div>
  );
}
