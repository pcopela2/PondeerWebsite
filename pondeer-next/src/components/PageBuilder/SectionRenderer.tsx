'use client';

import { PageSection } from '@/types';
import HeroBannerRenderer from './renderers/HeroBannerRenderer';
import ProductGridRenderer from './renderers/ProductGridRenderer';
import ProductCarouselRenderer from './renderers/ProductCarouselRenderer';
import TextBlockRenderer from './renderers/TextBlockRenderer';
import ImageGalleryRenderer from './renderers/ImageGalleryRenderer';
import CategoryShowcaseRenderer from './renderers/CategoryShowcaseRenderer';
import TestimonialsRenderer from './renderers/TestimonialsRenderer';
import CTABlockRenderer from './renderers/CTABlockRenderer';

interface SectionRendererProps {
  section: PageSection;
}

export default function SectionRenderer({ section }: SectionRendererProps) {
  switch (section.type) {
    case 'hero_banner':
      return <HeroBannerRenderer section={section} />;
    case 'product_grid':
      return <ProductGridRenderer section={section} />;
    case 'product_carousel':
      return <ProductCarouselRenderer section={section} />;
    case 'text_block':
      return <TextBlockRenderer section={section} />;
    case 'image_gallery':
      return <ImageGalleryRenderer section={section} />;
    case 'category_showcase':
      return <CategoryShowcaseRenderer section={section} />;
    case 'testimonials':
      return <TestimonialsRenderer section={section} />;
    case 'cta_block':
      return <CTABlockRenderer section={section} />;
    default:
      return (
        <div className="p-8 text-center text-gray-500">
          Unknown section type: {section.type}
        </div>
      );
  }
}
