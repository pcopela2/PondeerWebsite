'use client';

import { CTABlockSection } from '@/types';
import Link from 'next/link';

interface CTABlockRendererProps {
  section: CTABlockSection;
}

export default function CTABlockRenderer({ section }: CTABlockRendererProps) {
  const { title, description, buttonText, buttonLink, backgroundColor, textColor } = section.settings;

  return (
    <div 
      className="p-8 text-center"
      style={{
        backgroundColor: backgroundColor || '#f3f4f6',
        color: textColor || undefined,
      }}
    >
      <div className="max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold mb-4">{title}</h2>
        
        {description && (
          <p className="text-lg mb-8 opacity-90">{description}</p>
        )}
        
        <Link
          href={buttonLink}
          className="inline-block bg-purple-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-purple-700 transition-colors"
        >
          {buttonText}
        </Link>
      </div>
    </div>
  );
}
