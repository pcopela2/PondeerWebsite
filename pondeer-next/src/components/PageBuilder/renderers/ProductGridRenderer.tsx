'use client';

import { useState, useEffect } from 'react';
import { ProductGridSection } from '@/types';
import ProductCard from '@/components/ProductCard';

interface ProductGridRendererProps {
  section: ProductGridSection;
}

interface Product {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
  storeName: string;
  inventoryQty?: number;
}

export default function ProductGridRenderer({ section }: ProductGridRendererProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const { title, productIds, columns, showPrice, showAddToCart } = section.settings;

  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    5: 'grid-cols-5',
    6: 'grid-cols-6',
  };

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
      <div className={`grid ${gridCols[columns]} gap-6`}>
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            variant="compact"
          />
        ))}
      </div>
    </div>
  );
}
