'use client';

import { useState } from 'react';
import { ImageGallerySection } from '@/types';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

interface ImageGalleryEditorProps {
  section: ImageGallerySection;
  onUpdate: (updates: Partial<ImageGallerySection>) => void;
}

export default function ImageGalleryEditor({ section, onUpdate }: ImageGalleryEditorProps) {
  const [settings, setSettings] = useState(section.settings);

  const handleChange = (field: string, value: any) => {
    const newSettings = { ...settings, [field]: value };
    setSettings(newSettings);
    onUpdate({ settings: newSettings });
  };

  const addImage = () => {
    const newImages = [...settings.images, { url: '', alt: '', link: '' }];
    handleChange('images', newImages);
  };

  const updateImage = (index: number, field: string, value: string) => {
    const newImages = [...settings.images];
    newImages[index] = { ...newImages[index], [field]: value };
    handleChange('images', newImages);
  };

  const removeImage = (index: number) => {
    const newImages = settings.images.filter((_, i) => i !== index);
    handleChange('images', newImages);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Columns
        </label>
        <select
          value={settings.columns}
          onChange={(e) => handleChange('columns', parseInt(e.target.value))}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
        >
          <option value={2}>2 Columns</option>
          <option value={3}>3 Columns</option>
          <option value={4}>4 Columns</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Aspect Ratio
        </label>
        <select
          value={settings.aspectRatio}
          onChange={(e) => handleChange('aspectRatio', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
        >
          <option value="1:1">Square (1:1)</option>
          <option value="4:3">Standard (4:3)</option>
          <option value="16:9">Widescreen (16:9)</option>
        </select>
      </div>

      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-medium text-gray-700">
            Images ({settings.images.length})
          </label>
          <button
            onClick={addImage}
            className="flex items-center text-purple-600 hover:text-purple-700 text-sm"
          >
            <PlusIcon className="h-4 w-4 mr-1" />
            Add Image
          </button>
        </div>

        <div className="space-y-3">
          {settings.images.map((image, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-3">
              <div className="flex justify-between items-start mb-2">
                <span className="text-sm font-medium text-gray-700">Image {index + 1}</span>
                <button
                  onClick={() => removeImage(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
              
              <div className="space-y-2">
                <input
                  type="url"
                  placeholder="Image URL"
                  value={image.url}
                  onChange={(e) => updateImage(index, 'url', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500 text-sm"
                />
                <input
                  type="text"
                  placeholder="Alt text"
                  value={image.alt}
                  onChange={(e) => updateImage(index, 'alt', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500 text-sm"
                />
                <input
                  type="text"
                  placeholder="Link URL (optional)"
                  value={image.link}
                  onChange={(e) => updateImage(index, 'link', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500 text-sm"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
