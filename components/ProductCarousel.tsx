
import React, { useRef, useEffect, useCallback } from 'react';
import { Product } from '../types';
import ProductCard from './ProductCard';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

interface ProductCarouselProps {
  title: string;
  products: Product[];
  icon?: React.ElementType;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

const ProductCarousel: React.FC<ProductCarouselProps> = ({ title, products, icon: Icon, onLoadMore, hasMore }) => {
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = scrollContainerRef.current.clientWidth * 0.75; 
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };
  
  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    const sentinel = sentinelRef.current;

    if (observerRef.current) {
        observerRef.current.disconnect();
    }

    if (hasMore && onLoadMore && scrollContainer && sentinel) {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore) { // Double check hasMore in callback
                    onLoadMore();
                }
            },
            { 
                root: scrollContainer, // Observe intersections relative to the scroll container
                threshold: 0.1,      // Trigger when 10% of sentinel is visible
            }
        );
        observer.observe(sentinel);
        observerRef.current = observer;
    }

    return () => {
        if (observerRef.current) {
            observerRef.current.disconnect();
        }
    };
  }, [hasMore, onLoadMore, products]); // Re-setup observer if hasMore, onLoadMore, or products list changes

  if (!products || products.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby={`${title.toLowerCase().replace(/\s+/g, '-')}-carousel-title`}>
      <div className="flex justify-between items-center mb-3 sm:mb-4">
        <h2 id={`${title.toLowerCase().replace(/\s+/g, '-')}-carousel-title`} className="text-xl sm:text-2xl font-semibold text-gray-700 flex items-center">
          {Icon && <Icon className="h-5 w-5 sm:h-6 sm:w-6 mr-2 text-purple-600" />}
          {title}
        </h2>
        {products.length > 3 && ( 
            <div className="hidden sm:flex items-center space-x-2">
            <button
                onClick={() => scroll('left')}
                className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-purple-600 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500"
                aria-label={`Scroll ${title} left`}
            >
                <ChevronLeftIcon className="h-5 w-5" />
            </button>
            <button
                onClick={() => scroll('right')}
                className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-purple-600 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500"
                aria-label={`Scroll ${title} right`}
            >
                <ChevronRightIcon className="h-5 w-5" />
            </button>
            </div>
        )}
      </div>
      <div className="relative">
        <div
          ref={scrollContainerRef}
          className="flex space-x-3 sm:space-x-4 overflow-x-auto pb-4 -mb-4 scrollbar-thin scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400 scrollbar-track-transparent"
          role="region"
          aria-label={`${title} product carousel`}
        >
          {products.map((product) => (
            <div key={product.id} className="flex-shrink-0 w-[46%] sm:w-[30%] md:w-[23%] lg:w-[23%] xl:w-[18%]">
              <ProductCard product={product} variant="compact" />
            </div>
          ))}
          {/* Sentinel element for IntersectionObserver */}
          {hasMore && (
            <div ref={sentinelRef} className="flex-shrink-0 w-px h-px" aria-hidden="true"></div>
          )}
           <div className="flex-shrink-0 w-1"></div>
        </div>
      </div>
    </section>
  );
};

export default ProductCarousel;
