"use client";

import React, { useState, FormEvent, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useStores } from '../../contexts/StoreContext';
import { useProducts } from '../../contexts/ProductContext';
import { StoreConfig, Product as ProductType, ProductCategory } from '../../types';
import { BuildingStorefrontIcon, CheckCircleIcon, InformationCircleIcon, CogIcon, EyeIcon, EyeSlashIcon, PencilIcon, ArchiveBoxIcon, CurrencyDollarIcon, ExclamationTriangleIcon, PhotoIcon, ChatBubbleBottomCenterTextIcon, MapPinIcon, TagIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from '../../components/LoadingSpinner';
import { SAMPLE_CATEGORIES } from '../../services/shopifyService';

const countries = ["USA", "Canada", "United Kingdom", "Australia", "Germany", "France"]; // Sample countries

const MyStorePage: React.FC = () => {
  const { currentUser, updateCurrentUserData, isLoading: authLoading } = useAuth();
  const { stores, addStore, updateStore, getStoreById } = useStores(); 
  const { products: allProducts, isLoading: productsLoading, error: productsError } = useProducts();
  
  const [storeName, setStoreName] = useState('');
  const [storeImageUrl, setStoreImageUrl] = useState('');
  const [storeDescription, setStoreDescription] = useState('');
  const [productCategories, setProductCategories] = useState<ProductCategory[]>([]);
  const [addressLine1, setAddressLine1] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('USA');
  // Mock API fields are usually auto-generated or less critical for user input here
  const [mockApiUrl, setMockApiUrl] = useState(''); 
  const [mockApiKey, setMockApiKey] = useState('');
  
  const [formMessage, setFormMessage] = useState<{type: 'success' | 'error' | 'info', text: string} | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const existingStore = React.useMemo(() => {
    return currentUser?.ownedStoreId ? getStoreById(currentUser.ownedStoreId) : null;
  }, [currentUser?.ownedStoreId, getStoreById]);

  
  const [myStoreProducts, setMyStoreProducts] = useState<ProductType[]>([]);

  useEffect(() => {
    if (existingStore) {
      setStoreName(existingStore.name);
      setMockApiUrl(existingStore.mockApiUrl || '');
      setMockApiKey(existingStore.mockApiKey || '');
      setStoreImageUrl(existingStore.storeImageUrl || '');
      setStoreDescription(existingStore.storeDescription || '');
      setProductCategories(existingStore.productCategoriesOffered || []);
      setAddressLine1(existingStore.addressLine1 || '');
      setCity(existingStore.city || '');
      setState(existingStore.stateOrProvince || '');
      setPostalCode(existingStore.postalCode || '');
      setCountry(existingStore.country || 'USA');
      setIsEditing(true); 
      
      if (allProducts.length > 0) {
        const filtered = allProducts.filter(p => p.storeId === existingStore.id);
        setMyStoreProducts(filtered);
      } else {
        setMyStoreProducts([]);
      }
       // Check if essential details are missing to prompt completion
      if (!existingStore.storeDescription || (existingStore.productCategoriesOffered || []).length === 0 || !existingStore.addressLine1) {
        setFormMessage({type: 'info', text: "Welcome! Please complete your store profile to enhance your visibility on Pondeer."});
      }

    } else {
      setIsEditing(false); 
      setMyStoreProducts([]);
      // Reset fields for new store form (should ideally not happen if user is store owner and has no store, points to registration flow)
      setStoreName(''); setMockApiUrl(''); setMockApiKey(''); setStoreImageUrl(''); setStoreDescription('');
      setProductCategories([]); setAddressLine1(''); setCity(''); setState(''); setPostalCode(''); setCountry('USA');
      setFormMessage({type: 'info', text: "Register your store details below to get started on Pondeer."});
    }
  }, [existingStore, allProducts]);


  const handleCategoryToggle = (category: ProductCategory) => {
    setProductCategories(prev => 
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormMessage(null);
    if (!currentUser) {
      setFormMessage({type: 'error', text: "User not found. Please log in again."});
      return;
    }
    if (!storeName.trim()) {
      setFormMessage({type: 'error', text: "Store name is required."});
      return;
    }
     if (productCategories.length === 0) {
      setFormMessage({type: 'error', text: "Please select at least one product category."});
      return;
    }
    if (!addressLine1.trim() || !city.trim() || !state.trim() || !postalCode.trim() || !country.trim()) {
        setFormMessage({type: 'error', text: "Full store address is required."}); return;
    }
    if (storeDescription.trim().split(/\s+/).length > 70) { 
        setFormMessage({type: 'error', text: "Store description should be a concise blurb (max 70 words)."});
        return;
    }

    const storeDataPayload = {
        name: storeName.trim(),
        mockApiUrl: mockApiUrl.trim() || `https://mock-${storeName.toLowerCase().replace(/\s+/g, '-')}.example.com/api`,
        mockApiKey: mockApiKey.trim() || `mock_key_${Date.now().toString().slice(-4)}`,
        storeImageUrl: storeImageUrl.trim() || undefined,
        storeDescription: storeDescription.trim() || undefined,
        productCategoriesOffered: productCategories,
        addressLine1: addressLine1.trim(),
        city: city.trim(),
        stateOrProvince: state.trim(),
        postalCode: postalCode.trim(),
        country: country.trim(),
    };

    if (isEditing && existingStore) { 
      const updatedStoreData: StoreConfig = {
        ...existingStore,
        ...storeDataPayload,
      };
      try {
        updateStore(updatedStoreData);
        setFormMessage({type: 'success', text: `Store "${updatedStoreData.name}" updated successfully!`});
      } catch (error) {
        console.error("Error updating store:", error);
        setFormMessage({type: 'error', text: "Failed to update store. Please try again."});
      }

    } else { // Register new store (should generally be handled by registration flow)
      const newStore: StoreConfig = {
        id: `store-owner-${currentUser.id}-${Date.now()}`,
        ownerId: currentUser.id,
        ...storeDataPayload,
      };

      try {
        addStore(newStore);
        updateCurrentUserData({ ownedStoreId: newStore.id }); 
        setFormMessage({type: 'success', text: `Store "${newStore.name}" registered successfully!`});
      } catch (error) {
        console.error("Error registering store:", error);
        setFormMessage({type: 'error', text: "Failed to register store. Please try again."});
      }
    }
  };
  
  if (authLoading) { 
     return <LoadingSpinner />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-8 px-4">
      <div className="flex items-center space-x-3 mb-6">
        <BuildingStorefrontIcon className="h-10 w-10 text-purple-600" />
        <h1 className="text-3xl font-bold text-gray-800">My Store Management</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white shadow-xl rounded-lg p-6 space-y-6">
          <h2 className="text-2xl font-semibold text-gray-700 mb-1">
            {isEditing && existingStore ? `Edit Store: ${existingStore.name}` : "Register Your E-Commerce Store"}
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            {isEditing ? "Update your store details below." : "Connect your store to list products on Pondeer."} All API details are for simulation.
          </p>
          
          {formMessage && (
            <div className={`p-4 rounded-md text-sm ${
                formMessage.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 
                formMessage.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' :
                'bg-blue-50 text-blue-700 border border-blue-200'}`}>
              {formMessage.text}
            </div>
          )}

          <div>
            <label htmlFor="storeName" className="block text-sm font-medium text-gray-700">Store Name*</label>
            <input type="text" id="storeName" value={storeName} onChange={(e) => setStoreName(e.target.value)} required className="mt-1 input-form-field" placeholder="e.g., My Awesome Gadgets" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center"><TagIcon className="h-4 w-4 mr-1 text-gray-500" /> Product Categories Sold*</label>
            <div className="mt-1 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 max-h-40 overflow-y-auto p-3 border border-gray-300 rounded-md bg-gray-50">
              {SAMPLE_CATEGORIES.map(category => (
                <div key={category} className="flex items-center">
                  <input type="checkbox" id={`mystore-category-${category}`} name={category} checked={productCategories.includes(category)} onChange={() => handleCategoryToggle(category)} className="h-4 w-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500" />
                  <label htmlFor={`mystore-category-${category}`} className="ml-2 text-xs text-gray-700 select-none">{category}</label>
                </div>
              ))}
            </div>
          </div>

           <div>
            <label htmlFor="storeImageUrl" className="block text-sm font-medium text-gray-700 flex items-center">
              <PhotoIcon className="h-4 w-4 mr-1 text-gray-500"/> Store Image URL (Optional)
            </label>
            <input type="url" id="storeImageUrl" value={storeImageUrl} onChange={(e) => setStoreImageUrl(e.target.value)} placeholder="https://example.com/your-store-logo.png" className="mt-1 input-form-field" />
            <p className="text-xs text-gray-500 mt-1">Link to your store's banner or logo image.</p>
          </div>

          <div>
            <label htmlFor="storeDescription" className="block text-sm font-medium text-gray-700 flex items-center">
                <ChatBubbleBottomCenterTextIcon className="h-4 w-4 mr-1 text-gray-500"/> Store Description (Optional, max 70 words)
            </label>
            <textarea id="storeDescription" value={storeDescription} onChange={(e) => setStoreDescription(e.target.value)} rows={3} className="mt-1 input-form-field" placeholder="A short blurb about your store." />
            <p className="text-xs text-gray-500 mt-1">This will be shown on your store's page.</p>
          </div>
          
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center"><MapPinIcon className="h-4 w-4 mr-1 text-gray-500"/> Store Address*</label>
             <input type="text" value={addressLine1} onChange={e => setAddressLine1(e.target.value)} placeholder="Address Line 1" className="mt-1 input-form-field" required />
             <div className="grid grid-cols-2 gap-2 mt-2">
                <input type="text" value={city} onChange={e => setCity(e.target.value)} placeholder="City" className="input-form-field" required />
                <input type="text" value={state} onChange={e => setState(e.target.value)} placeholder="State/Province" className="input-form-field" required />
             </div>
             <div className="grid grid-cols-2 gap-2 mt-2">
                <input type="text" value={postalCode} onChange={e => setPostalCode(e.target.value)} placeholder="Postal Code" className="input-form-field" required />
                 <select value={country} onChange={e => setCountry(e.target.value)} className="input-form-field" required>
                    {countries.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
             </div>
          </div>


          <div className="pt-4 border-t border-gray-200">
            <h3 className="text-md font-medium text-gray-600 mb-2">Simulated API Details (Auto-managed)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="mockApiUrl" className="block text-xs font-medium text-gray-500">API URL</label>
                    <input type="text" id="mockApiUrl" value={mockApiUrl} onChange={(e) => setMockApiUrl(e.target.value)} placeholder="Auto-generated if blank" className="mt-1 input-form-field bg-gray-100 text-gray-500 text-xs" />
                </div>
                <div>
                    <label htmlFor="mockApiKey" className="block text-xs font-medium text-gray-500">API Key</label>
                    <input type="text" id="mockApiKey" value={mockApiKey} onChange={(e) => setMockApiKey(e.target.value)} placeholder="Auto-generated if blank" className="mt-1 input-form-field bg-gray-100 text-gray-500 text-xs" />
                </div>
            </div>
          </div>

          <button type="submit" className="w-full bg-purple-600 text-white py-2.5 px-4 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors font-medium">
            {isEditing ? 'Update Store Details' : 'Register Store'}
          </button>
        </form>

        {existingStore && (
            <section className="bg-white shadow-xl rounded-lg p-6 mt-8">
                <h2 className="text-2xl font-semibold text-gray-700 mb-6 flex items-center">
                    <CogIcon className="h-7 w-7 mr-3 text-purple-600"/> Your Products on Pondeer
                </h2>
                {productsLoading && <LoadingSpinner />}
                {productsError && <p className="text-red-500 bg-red-50 p-3 rounded-md">Error loading products: {productsError}</p>}
                {!productsLoading && !productsError && (
                myStoreProducts.length > 0 ? (
                    <div className="space-y-4">
                    {myStoreProducts.map(product => (
                        <div key={product.id} className="bg-gray-50 p-4 rounded-md shadow-sm border border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center">
                        <div className="flex items-center mb-3 sm:mb-0">
                            <img src={product.imageUrl} alt={product.name} className="w-16 h-16 object-cover rounded mr-4"/>
                            <div>
                            <h3 className="text-lg font-semibold text-gray-800">{product.name}</h3>
                            <p className="text-sm text-gray-500 flex items-center"><CurrencyDollarIcon className="h-4 w-4 mr-1"/> Price: ${product.price.toFixed(2)}</p>
                            <p className="text-sm text-gray-500 flex items-center"><ArchiveBoxIcon className="h-4 w-4 mr-1"/> Stock: {product.inventoryQuantity || 'N/A'}</p>
                            <p className={`text-sm font-medium flex items-center ${product.isVisible === false ? 'text-orange-600' : 'text-green-600'}`}>
                                {product.isVisible === false ? <EyeSlashIcon className="h-4 w-4 mr-1"/> : <EyeIcon className="h-4 w-4 mr-1"/>}
                                {product.isVisible === false ? 'Hidden' : 'Visible'}
                            </p>
                            </div>
                        </div>
                        <div className="flex space-x-2 mt-2 sm:mt-0 self-end sm:self-center">
                            <button className="text-xs bg-blue-500 text-white py-1 px-3 rounded-md hover:bg-blue-600 flex items-center" title="Edit Product (Simulated)">
                            <PencilIcon className="h-4 w-4 mr-1"/> Edit
                            </button>
                            <button className={`text-xs text-white py-1 px-3 rounded-md flex items-center ${product.isVisible === false ? 'bg-green-500 hover:bg-green-600' : 'bg-orange-500 hover:bg-orange-600'}`} title={product.isVisible === false ? "Show Product (Simulated)" : "Hide Product (Simulated)"}>
                            {product.isVisible === false ? <EyeIcon className="h-4 w-4 mr-1"/> : <EyeSlashIcon className="h-4 w-4 mr-1"/>}
                            {product.isVisible === false ? 'Show' : 'Hide'}
                            </button>
                        </div>
                        </div>
                    ))}
                    </div>
                ) : (
                    <p className="text-gray-500 italic">No products from your store are currently listed, or they are still loading. Ensure your store is configured to provide products.</p>
                )
                )}
                <div className="mt-6 bg-indigo-50 border-l-4 border-indigo-400 p-4 rounded-md">
                    <div className="flex">
                    <div className="flex-shrink-0">
                        <InformationCircleIcon className="h-5 w-5 text-indigo-400" aria-hidden="true" />
                    </div>
                    <div className="ml-3">
                        <p className="text-sm text-indigo-700">
                        This section shows products fetched from your store's simulated API. Full product management features (editing details, price, inventory, visibility) will be available here. Actions are currently simulated.
                        </p>
                    </div>
                    </div>
                </div>
            </section>
        )}
      
       <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md mt-8">
        <div className="flex">
          <div className="flex-shrink-0">
            <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" aria-hidden="true" />
          </div>
          <div className="ml-3">
            <p className="text-sm text-yellow-700">
              <strong>Important:</strong> This is a simulated environment. No real store data is accessed or modified. Product listings and API details are for demonstration only.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Add helper class for form inputs if not already global
const pageStyle = `
  .input-form-field {
    display: block;
    width: 100%;
    padding: 0.5rem 0.75rem;
    border-width: 1px;
    border-color: #D1D5DB; /* gray-300 */
    border-radius: 0.375rem; /* md */
    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); /* sm */
  }
  .input-form-field:focus {
    outline: none;
    --tw-ring-color: #A78BFA; /* purple-500 */
    border-color: #A78BFA; /* purple-500 */
    box-shadow: 0 0 0 1px #A78BFA;
  }
`;

// Move the style injection to useEffect to avoid SSR issues
useEffect(() => {
  const styleElement = document.getElementById('my-store-page-styles') || document.createElement('style');
  styleElement.id = 'my-store-page-styles';
  if (!document.getElementById('my-store-page-styles')) {
      styleElement.textContent = pageStyle;
      document.head.appendChild(styleElement);
  }
}, []); // Empty dependency array means this runs once on mount

export default MyStorePage;