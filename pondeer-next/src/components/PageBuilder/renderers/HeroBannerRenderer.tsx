'use client';

import { HeroBannerSection } from '@/types';
import Link from 'next/link';

interface HeroBannerRendererProps {
  section: HeroBannerSection;
}

export default function HeroBannerRenderer({ section }: HeroBannerRendererProps) {
  const { title, subtitle, backgroundImage, ctaText, ctaLink, alignment, height } = section.settings;

  const heightClasses = {
    small: 'h-64',
    medium: 'h-96',
    large: 'h-[32rem]',
  };

  const alignmentClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <div 
      className={`relative ${heightClasses[height]} flex items-center justify-center`}
      style={{
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
        backgroundColor: backgroundImage ? undefined : '#f3f4f6',
      }}
    >
      {backgroundImage && (
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
      )}
      
      <div className={`relative z-10 max-w-4xl mx-auto px-6 ${alignmentClasses[alignment]}`}>
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
          {title}
        </h1>
        
        {subtitle && (
          <p className="text-xl md:text-2xl text-white mb-8">
            {subtitle}
          </p>
        )}
        
        {ctaText && ctaLink && (
          <Link
            href={ctaLink}
            className="inline-block bg-purple-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-purple-700 transition-colors"
          >
            {ctaText}
          </Link>
        )}
      </div>
    </div>
  );
}
