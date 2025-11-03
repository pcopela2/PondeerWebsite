'use client';

import { TextBlockSection } from '@/types';

interface TextBlockRendererProps {
  section: TextBlockSection;
}

export default function TextBlockRenderer({ section }: TextBlockRendererProps) {
  const { content, alignment, backgroundColor, textColor, padding } = section.settings;

  const alignmentClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  const paddingClasses = {
    small: 'p-4',
    medium: 'p-8',
    large: 'p-12',
  };

  return (
    <div 
      className={`${alignmentClasses[alignment]} ${paddingClasses[padding]}`}
      style={{
        backgroundColor: backgroundColor || undefined,
        color: textColor || undefined,
      }}
    >
      <div 
        className="prose max-w-none"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </div>
  );
}
