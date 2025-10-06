import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useProducts } from '../contexts/ProductContext';
import { useCart } from '../contexts/CartContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { ShoppingCartIcon, PlusIcon, MinusIcon, TrashIcon, ArrowUpCircleIcon, ArrowDownCircleIcon } from '@heroicons/react/24/solid'; // Changed ShoppingCartIcon to solid, added new icons
import { ChevronLeftIcon, TagIcon, ChatBubbleLeftRightIcon, SquaresPlusIcon } from '@heroicons/react/24/outline';
import ProductCard from '../components/ProductCard'; 
import { fetchProductAlternatives, ProductWithJustification } from '../services/geminiService';
import { Product } from '../types';

const ProductDetailPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const { products: allProducts, isLoading: productsLoading } = useProducts();
  const { cartItems, addToCart, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  const product = allProducts.find(p => p.id === productId);
  const itemInCart = product ? cartItems.find(item => item.id === product.id) : undefined;

  const [premiumRecommendations, setPremiumRecommendations] = useState<ProductWithJustification[]>([]);
  const [affordableRecommendations, setAffordableRecommendations] = useState<ProductWithJustification[]>([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState<boolean>(false);
  const [recommendationsError, setRecommendationsError] = useState<string | null>(null);

  useEffect(() => {
    if (product && allProducts.length > 0) {
      const getRecommendations = async () => {
        setRecommendationsLoading(true);
        setRecommendationsError(null);
        try {
          // Ensure we don't send an empty list if allProducts only contains the current product
          const otherProducts = allProducts.filter(p => p.id !== product.id);
          if (otherProducts.length === 0) {
            setPremiumRecommendations([]);
            setAffordableRecommendations([]);
            setRecommendationsLoading(false);
            return;
          }
          const { premiumAlternatives, affordableAlternatives } = await fetchProductAlternatives(product, allProducts);
          setPremiumRecommendations(premiumAlternatives);
          setAffordableRecommendations(affordableAlternatives);
        } catch (error) {
          console.error("Failed to fetch recommendations:", error);
          setRecommendationsError("Could not load alternative suggestions at this time.");
        } finally {
          setRecommendationsLoading(false);
        }
      };
      getRecommendations();
    }
  }, [product, allProducts]);


  if (productsLoading) {
    return <LoadingSpinner />;
  }

  if (!product) {
    return (
      <div className="text-center py-10">
        <img src="/api/placeholder/404-product.svg" alt="Product Not Found" className="mx-auto h-48 w-48 text-gray-400 mb-4" />
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Product Not Found</h1>
        <p className="text-gray-600 mb-6">Sorry, we couldn't find the product you're looking for.</p>
        <button
          onClick={() => navigate('/')}
          className="bg-purple-600 text-white py-2 px-6 rounded-md hover:bg-purple-700 transition-colors flex items-center mx-auto"
        >
          <ChevronLeftIcon className="h-5 w-5 mr-2" />
          Back to Shop
        </button>
      </div>
    );
  }
  
  const handleAddToCart = () => {
    if (product.inventoryQuantity === undefined || product.inventoryQuantity > 0) {
      addToCart(product);
    }
  };

  const handleIncreaseQuantity = () => {
    if (itemInCart) {
      updateQuantity(product.id, itemInCart.quantity + 1);
    }
  };

  const handleDecreaseQuantity = () => {
    if (itemInCart) {
      updateQuantity(product.id, itemInCart.quantity - 1);
    }
  };
  
  const handleRemoveAll = () => {
    removeFromCart(product.id);
  };


  const relatedProducts = allProducts.filter(p => p.storeId === product.storeId && p.id !== product.id).slice(0, 4);

  const RecommendationSection: React.FC<{
    title: string;
    recommendations: ProductWithJustification[];
    icon: React.ElementType;
    isLoading: boolean;
    error: string | null;
  }> = ({ title, recommendations, icon: Icon, isLoading, error }) => {
    if (isLoading) {
      return (
        <section className="mt-12 pt-8 border-t">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
            <Icon className="h-7 w-7 mr-3 text-purple-600" />
            {title}
          </h2>
          <LoadingSpinner />
        </section>
      );
    }
    if (error) {
      return (
        <section className="mt-12 pt-8 border-t">
           <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
            <Icon className="h-7 w-7 mr-3 text-purple-600" />
            {title}
          </h2>
          <p className="text-red-500 bg-red-50 p-3 rounded-md">{error}</p>
        </section>
      );
    }
    if (recommendations.length === 0) {
      return (
         <section className="mt-12 pt-8 border-t">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <Icon className="h-7 w-7 mr-3 text-purple-600" />
                {title}
            </h2>
            <p className="text-gray-500 italic">No specific {title.toLowerCase().replace(' for you','').replace(' to consider','')} found at this time.</p>
        </section>
      );
    }

    return (
      <section className="mt-12 pt-8 border-t">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
          <Icon className="h-7 w-7 mr-3 text-purple-600" />
          {title}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-8">
          {recommendations.map(rec => (
            <div key={rec.product.id} className="flex flex-col">
              <ProductCard product={rec.product} variant="compact" />
              <p className="text-xs sm:text-sm text-gray-600 mt-2 p-2 bg-gray-50 rounded-b-md border border-t-0 border-gray-200 shadow-sm flex-grow">
                <span className="font-semibold text-purple-700">Pondeer Suggests:</span> {rec.justification}
              </p>
            </div>
          ))}
        </div>
      </section>
    );
  };


  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 inline-flex items-center text-sm font-medium text-purple-600 hover:text-purple-800"
      >
        <ChevronLeftIcon className="h-5 w-5 mr-1" />
        Back
      </button>

      <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-start">
        {/* Product Image */}
        <div className="bg-white p-4 rounded-lg shadow-lg aspect-square flex items-center justify-center">
          <img 
            src={product.imageUrl} 
            alt={product.name} 
            className="max-w-full max-h-[500px] object-contain rounded-md"
          />
        </div>

        {/* Product Details */}
        <div className="space-y-6">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-800">{product.name}</h1>
          
          <div className="text-sm text-gray-500">
            Sold by: <Link to={`/?storeFilterId=${product.storeId}`} className="text-purple-600 hover:underline font-medium">{product.storeSource}</Link>
          </div>

          <p className="text-3xl font-bold text-purple-600">${product.price.toFixed(2)}</p>
          
          {product.inventoryQuantity !== undefined && (
             <p className={`text-sm font-medium ${product.inventoryQuantity > 10 ? 'text-green-600' : product.inventoryQuantity > 0 ? 'text-yellow-600' : 'text-red-600'}`}>
                {product.inventoryQuantity > 0 ? `In Stock (${product.inventoryQuantity} available)` : 'Out of Stock'}
            </p>
          )}

          {itemInCart ? (
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="flex items-center border border-gray-300 rounded-md shadow-sm">
                <button
                  onClick={handleDecreaseQuantity}
                  className="p-2 sm:p-3 text-gray-600 hover:bg-gray-100 rounded-l-md focus:outline-none focus:ring-1 focus:ring-purple-500"
                  aria-label="Decrease quantity"
                >
                  <MinusIcon className="h-5 w-5" />
                </button>
                <span className="px-3 sm:px-4 py-1 text-gray-800 font-medium text-lg w-12 text-center">{itemInCart.quantity}</span>
                <button
                  onClick={handleIncreaseQuantity}
                  className="p-2 sm:p-3 text-gray-600 hover:bg-gray-100 rounded-r-md focus:outline-none focus:ring-1 focus:ring-purple-500"
                  aria-label="Increase quantity"
                  disabled={product.inventoryQuantity !== undefined && itemInCart.quantity >= product.inventoryQuantity}
                >
                  <PlusIcon className="h-5 w-5" />
                </button>
              </div>
              {itemInCart.quantity > 5 && (
                <button
                  onClick={handleRemoveAll}
                  className="p-2 sm:p-3 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md focus:outline-none focus:ring-1 focus:ring-red-500"
                  aria-label="Remove all from cart"
                >
                  <TrashIcon className="h-6 w-6" />
                </button>
              )}
            </div>
          ) : (
             <button
                onClick={handleAddToCart}
                disabled={product.inventoryQuantity === 0}
                className="w-full sm:w-auto bg-purple-600 text-white py-3 px-8 rounded-md hover:bg-purple-700 transition-colors flex items-center justify-center text-lg font-semibold shadow-md hover:shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <ShoppingCartIcon className="h-6 w-6 mr-2" />
                {product.inventoryQuantity === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
          )}
          
          <div>
            <h2 className="text-xl font-semibold text-gray-700 mb-2 flex items-center">
                <TagIcon className="h-5 w-5 mr-2 text-gray-500" />
                Description
            </h2>
            <p className="text-gray-600 leading-relaxed whitespace-pre-line">{product.description}</p>
          </div>
        </div>
      </div>

      {/* Gemini Powered Premium Alternatives */}
      <RecommendationSection
        title="Premium Alternatives For You"
        recommendations={premiumRecommendations}
        icon={ArrowUpCircleIcon}
        isLoading={recommendationsLoading}
        error={recommendationsError}
      />

      {/* Gemini Powered Affordable Options */}
      <RecommendationSection
        title="Affordable Options To Consider"
        recommendations={affordableRecommendations}
        icon={ArrowDownCircleIcon}
        isLoading={recommendationsLoading && premiumRecommendations.length === 0} // Only show loading if premium is also loading or has no results yet
        error={recommendationsError && premiumRecommendations.length === 0 ? recommendationsError : null} // Only show error if premium also errored or empty
      />


      {/* Related Products Section (from same store) */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-8 border-t">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <SquaresPlusIcon className="h-7 w-7 mr-3 text-purple-600" />
                More from {product.storeSource}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {relatedProducts.map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
            ))}
            </div>
        </section>
      )}

      {/* Customer Reviews Section (Placeholder) */}
      <section className="mt-16 pt-8 border-t">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
            <ChatBubbleLeftRightIcon className="h-7 w-7 mr-3 text-purple-600" />
            Customer Reviews
        </h2>
        <div className="bg-white shadow-lg rounded-lg p-8 text-center">
          <p className="text-gray-500 italic">Customer reviews are coming soon!</p>
          <p className="text-sm text-gray-400 mt-2">Be the first to share your thoughts on {product.name}.</p>
        </div>
      </section>
    </div>
  );
};

export default ProductDetailPage;
