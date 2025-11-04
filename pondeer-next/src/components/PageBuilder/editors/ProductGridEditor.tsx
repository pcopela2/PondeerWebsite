'use client';

import { useState } from 'react';
import { ProductGridSection } from '@/types';
import ProductSelector from '../ProductSelector';

interface ProductGridEditorProps {
  section: ProductGridSection;
  onUpdate: (updates: Partial<ProductGridSection>) => void;
  storeId?: string;
}

export default function ProductGridEditor({ section, onUpdate, storeId }: ProductGridEditorProps) {
  const [settings, setSettings] = useState(section.settings);
  const [isProductSelectorOpen, setIsProductSelectorOpen] = useState(false);

  const handleChange = (field: string, value: any) => {
    const newSettings = { ...settings, [field]: value };
    setSettings(newSettings);
    onUpdate({ settings: newSettings });
  };

  const handleProductSelect = (productIds: string[]) => {
    handleChange('productIds', productIds);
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
          Products ({settings.productIds.length} selected)
        </label>
        <button
          onClick={() => setIsProductSelectorOpen(true)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 text-left"
        >
          {settings.productIds.length === 0 
            ? 'Click to select products' 
            : `${settings.productIds.length} product${settings.productIds.length !== 1 ? 's' : ''} selected`
          }
        </button>
      </div>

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
          <option value={5}>5 Columns</option>
          <option value={6}>6 Columns</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={settings.showPrice}
            onChange={(e) => handleChange('showPrice', e.target.checked)}
            className="mr-2"
          />
          <span className="text-sm text-gray-700">Show Price</span>
        </label>

        <label className="flex items-center">
          <input
            type="checkbox"
            checked={settings.showAddToCart}
            onChange={(e) => handleChange('showAddToCart', e.target.checked)}
            className="mr-2"
          />
          <span className="text-sm text-gray-700">Show Add to Cart Button</span>
        </label>
      </div>

      <ProductSelector
        isOpen={isProductSelectorOpen}
        onClose={() => setIsProductSelectorOpen(false)}
        onSelect={handleProductSelect}
        selectedProductIds={settings.productIds}
        storeId={storeId}
      />
    </div>
  );
}
