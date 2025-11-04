'use client';

import { CategoryShowcaseSection } from '@/types';
import Link from 'next/link';

interface CategoryShowcaseRendererProps {
  section: CategoryShowcaseSection;
}

export default function CategoryShowcaseRenderer({ section }: CategoryShowcaseRendererProps) {
  const { title, categories, layout } = section.settings;

  if (categories.length === 0) {
    return (
      <div className="p-8 text-center">
        {title && <h2 className="text-2xl font-bold text-gray-800 mb-6">{title}</h2>}
        <p className="text-gray-600">No categories added</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      {title && <h2 className="text-2xl font-bold text-gray-800 mb-6">{title}</h2>}
      
      {layout === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories.map((category, index) => (
            <Link
              key={index}
              href={`/shop?category=${encodeURIComponent(category.category)}`}
              className="group block"
            >
              <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                {category.image && (
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={category.image}
                      alt={category.category}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 group-hover:text-purple-600 transition-colors">
                    {category.category}
                  </h3>
                  {category.productCount !== undefined && (
                    <p className="text-sm text-gray-600 mt-1">
                      {category.productCount} product{category.productCount !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex space-x-4 overflow-x-auto pb-4">
          {categories.map((category, index) => (
            <Link
              key={index}
              href={`/shop?category=${encodeURIComponent(category.category)}`}
              className="group flex-shrink-0"
            >
              <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow w-48">
                {category.image && (
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={category.image}
                      alt={category.category}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 group-hover:text-purple-600 transition-colors">
                    {category.category}
                  </h3>
                  {category.productCount !== undefined && (
                    <p className="text-sm text-gray-600 mt-1">
                      {category.productCount} product{category.productCount !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
