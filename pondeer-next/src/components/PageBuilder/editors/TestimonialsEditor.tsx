'use client';

import { useState } from 'react';
import { TestimonialsSection } from '@/types';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

interface TestimonialsEditorProps {
  section: TestimonialsSection;
  onUpdate: (updates: Partial<TestimonialsSection>) => void;
}

export default function TestimonialsEditor({ section, onUpdate }: TestimonialsEditorProps) {
  const [settings, setSettings] = useState(section.settings);

  const handleChange = (field: string, value: any) => {
    const newSettings = { ...settings, [field]: value };
    setSettings(newSettings);
    onUpdate({ settings: newSettings });
  };

  const addTestimonial = () => {
    const newTestimonials = [...settings.testimonials, { 
      text: '', 
      author: '', 
      role: '', 
      avatar: '', 
      rating: 5 
    }];
    handleChange('testimonials', newTestimonials);
  };

  const updateTestimonial = (index: number, field: string, value: string | number) => {
    const newTestimonials = [...settings.testimonials];
    newTestimonials[index] = { ...newTestimonials[index], [field]: value };
    handleChange('testimonials', newTestimonials);
  };

  const removeTestimonial = (index: number) => {
    const newTestimonials = settings.testimonials.filter((_, i) => i !== index);
    handleChange('testimonials', newTestimonials);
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
            Testimonials ({settings.testimonials.length})
          </label>
          <button
            onClick={addTestimonial}
            className="flex items-center text-purple-600 hover:text-purple-700 text-sm"
          >
            <PlusIcon className="h-4 w-4 mr-1" />
            Add Testimonial
          </button>
        </div>

        <div className="space-y-3">
          {settings.testimonials.map((testimonial, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-3">
              <div className="flex justify-between items-start mb-2">
                <span className="text-sm font-medium text-gray-700">Testimonial {index + 1}</span>
                <button
                  onClick={() => removeTestimonial(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
              
              <div className="space-y-2">
                <textarea
                  placeholder="Testimonial text"
                  value={testimonial.text}
                  onChange={(e) => updateTestimonial(index, 'text', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500 text-sm"
                  rows={3}
                />
                <input
                  type="text"
                  placeholder="Author name"
                  value={testimonial.author}
                  onChange={(e) => updateTestimonial(index, 'author', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500 text-sm"
                />
                <input
                  type="text"
                  placeholder="Role/Title (optional)"
                  value={testimonial.role}
                  onChange={(e) => updateTestimonial(index, 'role', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500 text-sm"
                />
                <input
                  type="url"
                  placeholder="Avatar URL (optional)"
                  value={testimonial.avatar}
                  onChange={(e) => updateTestimonial(index, 'avatar', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500 text-sm"
                />
                <input
                  type="number"
                  placeholder="Rating (1-5)"
                  value={testimonial.rating}
                  onChange={(e) => updateTestimonial(index, 'rating', parseInt(e.target.value) || 5)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500 text-sm"
                  min="1"
                  max="5"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
