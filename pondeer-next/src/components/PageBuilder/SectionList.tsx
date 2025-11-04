'use client';

import { SectionType } from '@/types';
import {
  PhotoIcon,
  Squares2X2Icon,
  RectangleStackIcon,
  DocumentTextIcon,
  ChatBubbleBottomCenterTextIcon,
  MegaphoneIcon,
  TagIcon,
} from '@heroicons/react/24/outline';

interface SectionListProps {
  onAddSection: (type: SectionType) => void;
}

const sectionTypes: Array<{
  type: SectionType;
  label: string;
  icon: any;
  description: string;
}> = [
  {
    type: 'hero_banner',
    label: 'Hero Banner',
    icon: PhotoIcon,
    description: 'Large header with image and call-to-action',
  },
  {
    type: 'product_grid',
    label: 'Product Grid',
    icon: Squares2X2Icon,
    description: 'Display products in a grid layout',
  },
  {
    type: 'product_carousel',
    label: 'Product Carousel',
    icon: RectangleStackIcon,
    description: 'Scrolling carousel of products',
  },
  {
    type: 'text_block',
    label: 'Text Block',
    icon: DocumentTextIcon,
    description: 'Rich text content',
  },
  {
    type: 'image_gallery',
    label: 'Image Gallery',
    icon: PhotoIcon,
    description: 'Grid of images',
  },
  {
    type: 'category_showcase',
    label: 'Category Showcase',
    icon: TagIcon,
    description: 'Display product categories',
  },
  {
    type: 'testimonials',
    label: 'Testimonials',
    icon: ChatBubbleBottomCenterTextIcon,
    description: 'Customer reviews and testimonials',
  },
  {
    type: 'cta_block',
    label: 'Call to Action',
    icon: MegaphoneIcon,
    description: 'Promotional call-to-action button',
  },
];

export default function SectionList({ onAddSection }: SectionListProps) {
  return (
    <div className="space-y-2">
      {sectionTypes.map(({ type, label, icon: Icon, description }) => (
        <button
          key={type}
          onClick={() => onAddSection(type)}
          className="w-full text-left p-3 border border-gray-200 rounded-md hover:bg-purple-50 hover:border-purple-300 transition-colors group"
        >
          <div className="flex items-start">
            <Icon className="h-5 w-5 text-gray-400 group-hover:text-purple-600 mr-2 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-gray-800 text-sm">{label}</p>
              <p className="text-xs text-gray-500 mt-0.5">{description}</p>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
