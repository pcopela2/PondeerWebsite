'use client';

import { useState, useEffect } from 'react';
import { ProductCarouselSection } from '@/types';
import ProductCard from '@/components/ProductCard';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

interface ProductCarouselRendererProps {
  section: ProductCarouselSection;
}

interface Product {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
  storeName: string;
  inventoryQty?: number;
}

export default function ProductCarouselRenderer({ section }: ProductCarouselRendererProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  const { title, productIds, autoplay, autoplaySpeed } = section.settings;

  useEffect(() => {
    async function loadProducts() {
      if (productIds.length === 0) {
        setProducts([]);
        setIsLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/page-config/products?ids=${productIds.join(',')}`);
        if (res.ok) {
          const data = await res.json();
          setProducts(data.data.products || []);
        }
      } catch (error) {
        console.error('Failed to load products:', error);
      } finally {
        setIsLoading(false);
      }
    }

    loadProducts();
  }, [productIds]);

  // Auto-play functionality
  useEffect(() => {
    if (!autoplay || products.length <= 4) return;

    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % (products.length - 3));
    }, autoplaySpeed);

    return () => clearInterval(interval);
  }, [autoplay, autoplaySpeed, products.length]);

  const nextSlide = () => {
    setCurrentIndex(prev => (prev + 1) % Math.max(1, products.length - 3));
  };

  const prevSlide = () => {
    setCurrentIndex(prev => prev === 0 ? Math.max(0, products.length - 4) : prev - 1);
  };

  if (isLoading) {
    return (
      <div className="p-8">
        {title && <h2 className="text-2xl font-bold text-gray-800 mb-6">{title}</h2>}
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="p-8 text-center">
        {title && <h2 className="text-2xl font-bold text-gray-800 mb-6">{title}</h2>}
        <p className="text-gray-600">No products selected</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      {title && <h2 className="text-2xl font-bold text-gray-800 mb-6">{title}</h2>}
      
      <div className="relative">
        <div className="overflow-hidden">
          <div 
            className="flex transition-transform duration-300 ease-in-out"
            style={{ transform: `translateX(-${currentIndex * 25}%)` }}
          >
            {products.map((product) => (
              <div key={product.id} className="flex-shrink-0 w-1/4 px-3">
                <ProductCard
                  product={product}
                  variant="compact"
                />
              </div>
            ))}
          </div>
        </div>

        {products.length > 4 && (
          <>
            <button
              onClick={prevSlide}
              className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 bg-white rounded-full shadow-lg p-2 hover:bg-gray-50"
            >
              <ChevronLeftIcon className="h-6 w-6 text-gray-600" />
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 bg-white rounded-full shadow-lg p-2 hover:bg-gray-50"
            >
              <ChevronRightIcon className="h-6 w-6 text-gray-600" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
