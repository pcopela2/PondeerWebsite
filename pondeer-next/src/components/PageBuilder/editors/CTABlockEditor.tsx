'use client';

import { useState } from 'react';
import { CTABlockSection } from '@/types';

interface CTABlockEditorProps {
  section: CTABlockSection;
  onUpdate: (updates: Partial<CTABlockSection>) => void;
}

export default function CTABlockEditor({ section, onUpdate }: CTABlockEditorProps) {
  const [settings, setSettings] = useState(section.settings);

  const handleChange = (field: string, value: any) => {
    const newSettings = { ...settings, [field]: value };
    setSettings(newSettings);
    onUpdate({ settings: newSettings });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title
        </label>
        <input
          type="text"
          value={settings.title}
          onChange={(e) => handleChange('title', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={settings.description || ''}
          onChange={(e) => handleChange('description', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
          rows={3}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Button Text
        </label>
        <input
          type="text"
          value={settings.buttonText}
          onChange={(e) => handleChange('buttonText', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Button Link
        </label>
        <input
          type="text"
          value={settings.buttonLink}
          onChange={(e) => handleChange('buttonLink', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
          placeholder="/shop"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Background Color
        </label>
        <input
          type="color"
          value={settings.backgroundColor || '#f3f4f6'}
          onChange={(e) => handleChange('backgroundColor', e.target.value)}
          className="w-full h-10 border border-gray-300 rounded-md"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Text Color
        </label>
        <input
          type="color"
          value={settings.textColor || '#000000'}
          onChange={(e) => handleChange('textColor', e.target.value)}
          className="w-full h-10 border border-gray-300 rounded-md"
        />
      </div>
    </div>
  );
}
