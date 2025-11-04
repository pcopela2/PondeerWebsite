'use client';

import { ImageGallerySection } from '@/types';
import Link from 'next/link';

interface ImageGalleryRendererProps {
  section: ImageGallerySection;
}

export default function ImageGalleryRenderer({ section }: ImageGalleryRendererProps) {
  const { images, columns, aspectRatio } = section.settings;

  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
  };

  const aspectRatioClasses = {
    '1:1': 'aspect-square',
    '4:3': 'aspect-[4/3]',
    '16:9': 'aspect-video',
  };

  if (images.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-600">No images added to gallery</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className={`grid ${gridCols[columns]} gap-4`}>
        {images.map((image, index) => (
          <div key={index} className="group relative overflow-hidden rounded-lg">
            <div className={`${aspectRatioClasses[aspectRatio]} overflow-hidden`}>
              <img
                src={image.url}
                alt={image.alt || `Gallery image ${index + 1}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            
            {image.link && (
              <Link
                href={image.link}
                className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center"
              >
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="bg-white text-black px-4 py-2 rounded-full text-sm font-medium">
                    View Details
                  </div>
                </div>
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
