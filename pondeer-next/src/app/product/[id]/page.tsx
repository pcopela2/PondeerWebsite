'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';
import ProductCarousel from '@/components/ProductCarousel';
import LoadingSpinner from '@/components/LoadingSpinner';
import { ShoppingCartIcon, BuildingStorefrontIcon, MapPinIcon } from '@heroicons/react/24/outline';

export default function ProductDetailPage() {
  const params = useParams();
  const [product, setProduct] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [store, setStore] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addToCart, cartItems } = useCart();

  const itemInCart = cartItems.find(item => item.id === product?.id);

  useEffect(() => {
    async function loadProduct() {
      try {
        const res = await fetch(`/api/products/${params.id}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data.data.product);
          setRelatedProducts(data.data.relatedProducts);
          setStore(data.data.store);
        }
      } catch (error) {
        console.error('Failed to load product:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadProduct();
  }, [params.id]);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Product Not Found</h1>
        <Link href="/shop" className="text-purple-600 hover:text-purple-800">
          Back to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6 lg:p-8">
          <div>
            <img 
              src={product.imageUrl} 
              alt={product.title} 
              className="w-full h-auto rounded-lg shadow-md"
            />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-4">{product.title}</h1>
            
            <div className="flex items-center mb-4 text-gray-600">
              <BuildingStorefrontIcon className="h-5 w-5 mr-2" />
              <Link href={`/?storeFilterId=${store?.id}`} className="hover:text-purple-600">
                {product.storeName}
              </Link>
            </div>

            {store?.city && store?.stateOrProvince && (
              <div className="flex items-center mb-4 text-gray-600">
                <MapPinIcon className="h-5 w-5 mr-2" />
                <span>{store.city}, {store.stateOrProvince}</span>
              </div>
            )}

            <div className="mb-6">
              <div className="flex items-baseline mb-2">
                <span className="text-4xl font-bold text-purple-600">
                  ${product.price.toFixed(2)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="ml-3 text-xl text-gray-500 line-through">
                    ${product.compareAtPrice.toFixed(2)}
                  </span>
                )}
              </div>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-green-600 font-medium">
                  Save ${(product.compareAtPrice - product.price).toFixed(2)} (
                  {Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)}% off)
                </span>
              )}
            </div>

            {product.inventoryQty !== undefined && (
              <p className={`mb-4 ${product.inventoryQty > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {product.inventoryQty > 0 ? `${product.inventoryQty} in stock` : 'Out of stock'}
              </p>
            )}

            {product.category && (
              <div className="mb-4">
                <span className="inline-block bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm">
                  {product.category}
                </span>
              </div>
            )}

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
              <div className="flex items-center space-x-4">
                <input
                  type="number"
                  min="1"
                  max={product.inventoryQty || 99}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-24 px-4 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                />
                <button
                  onClick={handleAddToCart}
                  disabled={product.inventoryQty === 0}
                  className="flex-1 bg-purple-600 text-white py-3 px-6 rounded-md hover:bg-purple-700 transition-colors flex items-center justify-center font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  <ShoppingCartIcon className="h-5 w-5 mr-2" />
                  {itemInCart ? `Add ${quantity} More to Cart` : `Add ${quantity} to Cart`}
                </button>
              </div>
              {itemInCart && (
                <p className="mt-2 text-sm text-gray-600">
                  Already in cart: {itemInCart.quantity} {itemInCart.quantity === 1 ? 'item' : 'items'}
                </p>
              )}
            </div>

            {product.description && (
              <div className="border-t pt-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-3">Product Description</h2>
                <div 
                  className="text-gray-700 leading-relaxed prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="mt-12">
          <ProductCarousel 
            title="More from this Store"
            products={relatedProducts}
          />
        </div>
      )}
    </div>
  );
}

