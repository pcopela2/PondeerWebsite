'use client';

import { useState } from 'react';
import { CategoryShowcaseSection } from '@/types';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

interface CategoryShowcaseEditorProps {
  section: CategoryShowcaseSection;
  onUpdate: (updates: Partial<CategoryShowcaseSection>) => void;
}

export default function CategoryShowcaseEditor({ section, onUpdate }: CategoryShowcaseEditorProps) {
  const [settings, setSettings] = useState(section.settings);

  const handleChange = (field: string, value: any) => {
    const newSettings = { ...settings, [field]: value };
    setSettings(newSettings);
    onUpdate({ settings: newSettings });
  };

  const addCategory = () => {
    const newCategories = [...settings.categories, { category: '', image: '', productCount: 0 }];
    handleChange('categories', newCategories);
  };

  const updateCategory = (index: number, field: string, value: string | number) => {
    const newCategories = [...settings.categories];
    newCategories[index] = { ...newCategories[index], [field]: value };
    handleChange('categories', newCategories);
  };

  const removeCategory = (index: number) => {
    const newCategories = settings.categories.filter((_, i) => i !== index);
    handleChange('categories', newCategories);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title
        </label>
        <input
          type="text"
          value={settings.title || ''}
          onChange={(e) => handleChange('title', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Layout
        </label>
        <select
          value={settings.layout}
          onChange={(e) => handleChange('layout', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
        >
          <option value="grid">Grid</option>
          <option value="carousel">Carousel</option>
        </select>
      </div>

      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-medium text-gray-700">
            Categories ({settings.categories.length})
          </label>
          <button
            onClick={addCategory}
            className="flex items-center text-purple-600 hover:text-purple-700 text-sm"
          >
            <PlusIcon className="h-4 w-4 mr-1" />
            Add Category
          </button>
        </div>

        <div className="space-y-3">
          {settings.categories.map((category, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-3">
              <div className="flex justify-between items-start mb-2">
                <span className="text-sm font-medium text-gray-700">Category {index + 1}</span>
                <button
                  onClick={() => removeCategory(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
              
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Category name"
                  value={category.category}
                  onChange={(e) => updateCategory(index, 'category', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500 text-sm"
                />
                <input
                  type="url"
                  placeholder="Image URL (optional)"
                  value={category.image}
                  onChange={(e) => updateCategory(index, 'image', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500 text-sm"
                />
                <input
                  type="number"
                  placeholder="Product count (optional)"
                  value={category.productCount}
                  onChange={(e) => updateCategory(index, 'productCount', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500 text-sm"
                  min="0"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
