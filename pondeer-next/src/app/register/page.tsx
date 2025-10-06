"use client";

import React, { useState, FormEvent, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { StoreConfig, ProductCategory } from '../../types';
import { useStores } from '../../contexts/StoreContext';
import { SAMPLE_CATEGORIES } from '../../services/shopifyService'; // Import categories

// SVG Icons
const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 text-gray-400">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  </svg>
);

const MailIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
  </svg>
);

const LockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
  </svg>
);

const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-500 hover:text-gray-700">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.432 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" className="w-5 h-5">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
    <path fill="none" d="M0 0h48v48H0z"></path>
  </svg>
);

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M19.393 13.732c-.086.485-.306 1.109-.533 1.637-.23.535-.508.995-.812 1.365-.36.425-.721.75-1.129.984-.399.231-.828.345-1.341.345-.563 0-1.097-.133-1.603-.399-.505-.266-.934-.618-1.285-1.056-.352-.438-.63-.962-.835-1.572h-.035c-.304.594-.657 1.093-1.061 1.498-.404.405-.884.608-1.44.608-.582 0-1.15-.174-1.705-.521-.555-.348-.995-.837-1.32-1.468-.211-.39-.36-.807-.446-1.251-.086-.444-.13-.905-.13-1.382 0-.85.181-1.664.542-2.441.36-.777.85-1.424 1.468-1.94.618-.517 1.305-.774 2.06-.774.529 0 1.05.137 1.564.412.513.275.957.641 1.331 1.097h.034c.311-.6.678-1.093 1.1-1.478.423-.385.877-.577 1.365-.577.172 0 .392.022.66.065.267.043.485.08.653.111l.139.028c.022-.24.033-.485.033-.734a4.02 4.02 0 00-.589-2.164c-.38-.59-.884-.962-1.511-1.118l.305-1.082c.62.159 1.15.449 1.591.871.442.422.774.968.995 1.637.078.29.13.626.152.998h.043c.193-.348.422-.656.69-.925.267-.269.531-.48.791-.634.33-.19.64-.285.928-.285.506 0 .977.169 1.416.506.438.337.758.797.959 1.381.146.405.219.866.219 1.383 0 .405-.05.828-.153 1.269zm-3.093-5.267c.005-.008.005-.017.005-.022a.49.49 0 00-.13-.33.48.48 0 00-.34-.136c-.144.022-.288.136-.379.25-.102.136-.141.29-.119.462.016.145.093.288.23.374.135.086.287.119.454.097.022-.008.04-.017.054-.022a.52.52 0 00.17-.181.505.505 0 00.055-.25z"/>
  </svg>
);

const GlobeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-gray-500">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 21l5.25-11.25L21 21m-9-3.75h.008v.008H12v-.008zM12 15h.008v.008H12v-.008zm0 2.25h.008v.008H12v-.008zM12 12a9 9 0 110-18 9 9 0 010 18z" />
    </svg>
);

const ChevronLeftIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 ml-1.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
  </svg>
);

const ArrowLeftIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 mr-1.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
  </svg>
);

const shoppingImages = [
  "https://picsum.photos/seed/registershop1/800/1200",
  "https://picsum.photos/seed/registershop2/800/1200",
  "https://picsum.photos/seed/registershop3/800/1200",
  "https://picsum.photos/seed/registershop4/800/1200",
  "https://picsum.photos/seed/registershop5/800/1200",
];

const countries = ["USA", "Canada", "United Kingdom", "Australia", "Germany", "France"]; // Sample countries


interface StoreDetailsState {
  name: string;
  description: string;
  imageUrl: string;
  categories: ProductCategory[];
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

interface SyncOptionsState {
  syncMethod: 'shopify' | 'crawl' | 'skip' | null;
  shopifyStoreUrl: string;
  websiteToCrawl: string;
}

const RegisterPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isStoreOwner, setIsStoreOwner] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  
  const { register, error: authError, isLoading, updateCurrentUserData } = useAuth();
  const { addStore } = useStores();
  const router = useRouter();

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Onboarding states
  const [currentOnboardingStep, setCurrentOnboardingStep] = useState(0); // 0: User Info, 1: Store Info, 2: Sync Options
  const [storeDetails, setStoreDetails] = useState<StoreDetailsState>({
    name: '', description: '', imageUrl: '', categories: [],
    addressLine1: '', city: '', state: '', postalCode: '', country: 'USA',
  });
  const [syncOptions, setSyncOptions] = useState<SyncOptionsState>({
    syncMethod: null, shopifyStoreUrl: '', websiteToCrawl: '',
  });


  const goToPreviousImage = () => setCurrentImageIndex((prev) => prev === 0 ? shoppingImages.length - 1 : prev - 1);
  const goToNextImage = () => setCurrentImageIndex((prev) => prev === shoppingImages.length - 1 ? 0 : prev + 1);
  
  useEffect(() => {
    const timer = setInterval(goToNextImage, 7000);
    return () => clearInterval(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentImageIndex]);

  // Add style injection useEffect to avoid SSR issues
  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.textContent = pageStyles;
    document.head.appendChild(styleElement);

    // Cleanup function to remove the style when component unmounts
    return () => {
      if (styleElement.parentNode) {
        styleElement.parentNode.removeChild(styleElement);
      }
    };
  }, []); // Empty dependency array means this runs once on mount

  const handleStoreDetailsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setStoreDetails(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCategoryToggle = (category: ProductCategory) => {
    setStoreDetails(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }));
  };

  const handleSyncOptionsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSyncOptions(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };
  
  const validateStep0 = () => {
    if (password !== confirmPassword) { setFormError("Passwords do not match."); return false; }
    if (password.length < 6) { setFormError("Password must be at least 6 characters long."); return false; }
    setFormError(null);
    return true;
  };

  const validateStep1 = () => {
    if (!storeDetails.name.trim()) { setFormError("Store name is required."); return false; }
    if (storeDetails.categories.length === 0) { setFormError("Please select at least one product category."); return false; }
    if (!storeDetails.addressLine1.trim() || !storeDetails.city.trim() || !storeDetails.state.trim() || !storeDetails.postalCode.trim() || !storeDetails.country.trim()) {
        setFormError("Full store address is required."); return false;
    }
    setFormError(null);
    return true;
  };
  
  const validateStep2 = () => {
    if (!syncOptions.syncMethod) { setFormError("Please select a connection method or choose to skip."); return false; }
    if (syncOptions.syncMethod === 'shopify' && !syncOptions.shopifyStoreUrl.trim()) {
      setFormError("Shopify Store URL is required for Shopify sync."); return false;
    }
    if (syncOptions.syncMethod === 'crawl' && !syncOptions.websiteToCrawl.trim()) {
      setFormError("Website URL is required for manual crawl."); return false;
    }
    setFormError(null);
    return true;
  }

  const handleNextStep = () => {
    setFormError(null); // Clear previous errors
    if (currentOnboardingStep === 0) {
      if (validateStep0()) setCurrentOnboardingStep(1);
    } else if (currentOnboardingStep === 1) {
      if (validateStep1()) setCurrentOnboardingStep(2);
    }
  };

  const handlePreviousStep = () => {
    setFormError(null);
    if (currentOnboardingStep > 0) setCurrentOnboardingStep(prev => prev - 1);
  };
  
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!isStoreOwner) { // Standard user registration
      if (!validateStep0()) return;
      const user = await register(email, password, 'user');
      if (user) router.push('/');
      return;
    }

    // Store owner multi-step logic
    if (currentOnboardingStep < 2) {
      handleNextStep();
      return;
    }

    // Final step for store owner: Complete Registration
    if (!validateStep2()) return;

    const user = await register(email, password, 'store_owner', true);
    if (user) {
      const newStore: StoreConfig = {
        id: `store-owner-${user.id}-${Date.now()}`,
        name: storeDetails.name,
        mockApiUrl: `https://mock-${storeDetails.name.toLowerCase().replace(/\s+/g, '-')}.example.com/api`,
        mockApiKey: `mock_key_${Date.now().toString().slice(-4)}`,
        ownerId: user.id,
        storeImageUrl: storeDetails.imageUrl || undefined,
        storeDescription: storeDetails.description || undefined,
        addressLine1: storeDetails.addressLine1,
        city: storeDetails.city,
        stateOrProvince: storeDetails.state,
        postalCode: storeDetails.postalCode,
        country: storeDetails.country,
        productCategoriesOffered: storeDetails.categories,
        // latitude, longitude could be set by a geocoding service in a real app
      };
      addStore(newStore);
      updateCurrentUserData({ ownedStoreId: newStore.id });
      router.push('/my-store');
    }
  };

  const renderStep0Form = () => (
    <>
      <div>
        <label htmlFor="email-address" className="block text-xs font-medium text-gray-700 mb-1">
          Email Address<span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><MailIcon /></div>
          <input id="email-address" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="you@example.com" />
        </div>
      </div>
      <div>
        <label htmlFor="password" className="block text-xs font-medium text-gray-700 mb-1">
          Password<span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><LockIcon /></div>
          <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input-field pr-10" placeholder="Min. 6 characters" />
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center" aria-label={showPassword ? "Hide password" : "Show password"}><EyeIcon /></button>
        </div>
      </div>
      <div>
        <label htmlFor="confirm-password" className="block text-xs font-medium text-gray-700 mb-1">
          Confirm Password<span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><LockIcon /></div>
          <input id="confirm-password" name="confirm-password" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="input-field pr-10" placeholder="Re-enter password" />
          <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center" aria-label={showConfirmPassword ? "Hide password" : "Show password"}><EyeIcon /></button>
        </div>
      </div>
    </>
  );

  const renderStep1Form = () => (
    <>
      <h3 className="text-lg font-semibold text-gray-800 mb-3">Tell us about your store</h3>
      <div>
        <label htmlFor="storeName" className="form-label">Store Name<span className="text-red-500">*</span></label>
        <input type="text" name="name" id="storeName" value={storeDetails.name} onChange={handleStoreDetailsChange} className="input-field" placeholder="e.g., My Awesome Boutique" required />
      </div>
      <div>
        <label className="form-label">Types of Products Sold<span className="text-red-500">*</span></label>
        <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-2 max-h-32 overflow-y-auto p-2 border border-gray-300 rounded-md bg-gray-50">
          {SAMPLE_CATEGORIES.map(category => (
            <div key={category} className="flex items-center">
              <input type="checkbox" id={`category-${category}`} name={category} checked={storeDetails.categories.includes(category)} onChange={() => handleCategoryToggle(category)} className="h-4 w-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500" />
              <label htmlFor={`category-${category}`} className="ml-2 text-xs text-gray-700 select-none">{category}</label>
            </div>
          ))}
        </div>
      </div>
      <div>
        <label htmlFor="description" className="form-label">Store Description (Optional)</label>
        <textarea name="description" id="description" value={storeDetails.description} onChange={handleStoreDetailsChange} rows={2} className="input-field" placeholder="A short blurb about your store" />
      </div>
      <div>
        <label htmlFor="imageUrl" className="form-label">Store Image URL (Optional)</label>
        <input type="url" name="imageUrl" id="imageUrl" value={storeDetails.imageUrl} onChange={handleStoreDetailsChange} className="input-field" placeholder="https://example.com/logo.png" />
      </div>
      <h4 className="text-md font-medium text-gray-700 mt-2 mb-1">Store Address<span className="text-red-500">*</span></h4>
      <div>
        <label htmlFor="addressLine1" className="form-label sr-only">Address Line 1</label>
        <input type="text" name="addressLine1" id="addressLine1" value={storeDetails.addressLine1} onChange={handleStoreDetailsChange} className="input-field mb-2" placeholder="Address Line 1" required />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="city" className="form-label sr-only">City</label>
          <input type="text" name="city" id="city" value={storeDetails.city} onChange={handleStoreDetailsChange} className="input-field" placeholder="City" required />
        </div>
        <div>
          <label htmlFor="state" className="form-label sr-only">State/Province</label>
          <input type="text" name="state" id="state" value={storeDetails.state} onChange={handleStoreDetailsChange} className="input-field" placeholder="State/Province" required />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-2">
        <div>
          <label htmlFor="postalCode" className="form-label sr-only">Postal Code</label>
          <input type="text" name="postalCode" id="postalCode" value={storeDetails.postalCode} onChange={handleStoreDetailsChange} className="input-field" placeholder="Postal Code" required />
        </div>
        <div>
          <label htmlFor="country" className="form-label sr-only">Country</label>
          <select name="country" id="country" value={storeDetails.country} onChange={handleStoreDetailsChange} className="input-field" required>
            {countries.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>
    </>
  );
  
  const renderStep2Form = () => (
    <>
      <h3 className="text-lg font-semibold text-gray-800 mb-3">Connect Your Store (Simulated)</h3>
      <p className="text-xs text-gray-500 mb-3">Choose how you'd like to import your products. This is for demonstration.</p>
      
      <div className="space-y-3">
        {/* Shopify Option */}
        <label className={`block p-3 border rounded-lg cursor-pointer ${syncOptions.syncMethod === 'shopify' ? 'bg-purple-50 border-purple-500 ring-1 ring-purple-500' : 'border-gray-300 hover:border-gray-400'}`}>
          <div className="flex items-center">
            <input type="radio" name="syncMethod" value="shopify" checked={syncOptions.syncMethod === 'shopify'} onChange={(e) => setSyncOptions(prev => ({...prev, syncMethod: 'shopify'}))} className="h-4 w-4 text-purple-600 border-gray-300 focus:ring-purple-500 mr-3"/>
            <span className="text-sm font-medium text-gray-700">Sync with Shopify</span>
          </div>
          {syncOptions.syncMethod === 'shopify' && (
            <div className="mt-2 pl-7 space-y-2">
              <input type="url" name="shopifyStoreUrl" value={syncOptions.shopifyStoreUrl} onChange={handleSyncOptionsChange} className="input-field text-xs" placeholder="your-store.myshopify.com" />
              <input type="text" className="input-field text-xs" placeholder="Simulated API Key (Optional)" />
              <input type="password"className="input-field text-xs" placeholder="Simulated API Password (Optional)" />
            </div>
          )}
        </label>

        {/* Manual Crawl Option */}
        <label className={`block p-3 border rounded-lg cursor-pointer ${syncOptions.syncMethod === 'crawl' ? 'bg-purple-50 border-purple-500 ring-1 ring-purple-500' : 'border-gray-300 hover:border-gray-400'}`}>
          <div className="flex items-center">
            <input type="radio" name="syncMethod" value="crawl" checked={syncOptions.syncMethod === 'crawl'} onChange={(e) => setSyncOptions(prev => ({...prev, syncMethod: 'crawl'}))} className="h-4 w-4 text-purple-600 border-gray-300 focus:ring-purple-500 mr-3"/>
            <span className="text-sm font-medium text-gray-700">Manual Website Crawl</span>
          </div>
          {syncOptions.syncMethod === 'crawl' && (
            <div className="mt-2 pl-7 space-y-2">
              <input type="url" name="websiteToCrawl" value={syncOptions.websiteToCrawl} onChange={handleSyncOptionsChange} className="input-field text-xs" placeholder="https://www.yourwebsite.com" />
              <p className="text-xs text-gray-500">$20 one-time setup. Monthly fees may apply.</p>
            </div>
          )}
        </label>
        
        {/* Skip Option */}
        <label className={`block p-3 border rounded-lg cursor-pointer ${syncOptions.syncMethod === 'skip' ? 'bg-purple-50 border-purple-500 ring-1 ring-purple-500' : 'border-gray-300 hover:border-gray-400'}`}>
           <div className="flex items-center">
             <input type="radio" name="syncMethod" value="skip" checked={syncOptions.syncMethod === 'skip'} onChange={(e) => setSyncOptions(prev => ({...prev, syncMethod: 'skip'}))} className="h-4 w-4 text-purple-600 border-gray-300 focus:ring-purple-500 mr-3"/>
            <span className="text-sm font-medium text-gray-700">Skip and Set Up Later</span>
           </div>
        </label>
      </div>
    </>
  );

  const getStepTitle = () => {
    if (!isStoreOwner) return "Create your account";
    switch (currentOnboardingStep) {
      case 0: return "Create your Store Owner Account";
      case 1: return "Store Details";
      case 2: return "Connect Your Store";
      default: return "Register";
    }
  };


  return (
    <div className="flex flex-col lg:flex-row h-screen overflow-hidden lg:bg-transparent bg-gray-100">
      <div className="w-full lg:w-2/5 flex flex-col lg:bg-white lg:overflow-y-auto lg:p-10 fixed inset-0 lg:static items-center justify-center lg:items-stretch lg:justify-start p-4">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6 sm:p-8 max-w-md w-full max-h-[95vh] overflow-y-auto flex flex-col lg:bg-transparent lg:rounded-none lg:shadow-none lg:border-none lg:p-0 lg:max-w-none lg:max-h-full">
          <header className="flex justify-between items-center mb-6">
            <Link href="/" className="text-2xl font-bold text-purple-600 hover:opacity-80 transition-opacity">Pondeer</Link>
            <p className="text-sm text-gray-600">Already have an account? <Link href="/login" className="font-semibold text-purple-600 hover:text-purple-500">Login</Link></p>
          </header>

          <main className="flex-grow flex flex-col items-center justify-center lg:items-center lg:justify-start">
            <div className="w-full max-w-sm lg:max-w-md space-y-6"> 
              <div className="flex flex-col items-center">
                <div className="bg-gray-100 rounded-full p-3 mb-4"><UserIcon /></div>
                <h2 className="text-xl font-semibold text-gray-900">{getStepTitle()}</h2>
                <p className="text-sm text-gray-500 mt-1">
                  {isStoreOwner && currentOnboardingStep > 0 ? `Step ${currentOnboardingStep + 1} of 3` : "Enter your details to register."}
                </p>
              </div>
              
              {(authError || formError) && (
                <div className="rounded-md bg-red-50 p-3"><p className="text-xs font-medium text-red-700">{authError || formError}</p></div>
              )}

              {/* Social login buttons only on first step */}
              {currentOnboardingStep === 0 && (
                <div className="flex space-x-3">
                  <button type="button" disabled={isLoading} className="social-button"><AppleIcon /> <span className="ml-2">Apple</span></button>
                  <button type="button" disabled={isLoading} className="social-button"><GoogleIcon /> <span className="ml-2">Google</span></button>
                </div>
              )}

              <div className="relative flex items-center">
                <div className="flex-grow border-t border-gray-300"></div><span className="flex-shrink mx-2 text-xs text-gray-400">OR</span><div className="flex-grow border-t border-gray-300"></div>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Make the step container relative and remove min-h-[250px] and absolute positioning for dynamic sizing */}
                <div className="w-full space-y-4 transition-all duration-500 ease-in-out">
                  {currentOnboardingStep === 0 && renderStep0Form()}
                  {isStoreOwner && currentOnboardingStep === 1 && renderStep1Form()}
                  {isStoreOwner && currentOnboardingStep === 2 && renderStep2Form()}
                </div>

                <div className="flex items-start">
                  <div className="flex items-center h-5">
                      <input id="isStoreOwner" name="isStoreOwner" type="checkbox" checked={isStoreOwner} onChange={(e) => { setIsStoreOwner(e.target.checked); if (!e.target.checked) setCurrentOnboardingStep(0); setFormError(null); }} className="focus:ring-purple-500 h-3 w-3 text-purple-600 border-gray-300 rounded"/>
                  </div>
                  <div className="ml-2 text-xs">
                      <label htmlFor="isStoreOwner" className="font-medium text-gray-700">Register as a Store Owner</label>
                      <p className="text-gray-500">List products from your own store.</p>
                  </div>
                </div>

                <div className="flex flex-col space-y-2">
                    {isStoreOwner && currentOnboardingStep > 0 && (
                        <button type="button" onClick={handlePreviousStep} disabled={isLoading} className="secondary-button flex items-center justify-center">
                            <ArrowLeftIcon /> Back
                        </button>
                    )}
                    <button type="submit" disabled={isLoading} className="primary-button flex items-center justify-center">
                    {isLoading ? (<div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>) 
                               : isStoreOwner ? (currentOnboardingStep === 2 ? "Complete Registration" : <>Continue <ArrowRightIcon /></>) 
                               : "Create Account"}
                    </button>
                </div>
              </form>
            </div>
          </main>

          <footer className="flex justify-between items-center mt-6 text-xs text-gray-500">
            <p>&copy; {new Date().getFullYear()} Pondeer</p>
            <button className="flex items-center hover:text-gray-700"><GlobeIcon /><span className="ml-1">ENG</span>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3 ml-0.5"><path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.25 4.25a.75.75 0 01-1.06 0L5.23 8.27a.75.75 0 01.02-1.06z" clipRule="evenodd" /></svg>
            </button>
          </footer>
        </div>
      </div>

       <div className="hidden lg:flex lg:w-3/5 h-full items-center justify-center lg:p-12 bg-gray-50">
        <div className="w-full h-full relative rounded-2xl shadow-xl overflow-hidden">
            <img src={shoppingImages[currentImageIndex]} alt={`Shopping inspiration ${currentImageIndex + 1}`} className="w-full h-full object-cover transition-opacity duration-1000 ease-in-out" />
            <button onClick={goToPreviousImage} className="carousel-nav-button left-4" aria-label="Previous image"><ChevronLeftIcon /></button>
            <button onClick={goToNextImage} className="carousel-nav-button right-4" aria-label="Next image"><ChevronRightIcon /></button>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;

// Helper styles (could be in a global CSS or index.html if preferred)
const pageStyles = `
  .input-field {
    display: block;
    width: 100%;
    padding-left: 2.5rem; /* For icon */
    padding-right: 0.75rem;
    padding-top: 0.75rem;
    padding-bottom: 0.75rem;
    border-width: 1px;
    border-color: #D1D5DB; /* gray-300 */
    border-radius: 0.75rem; /* xl */
    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); /* sm */
    background-color: #F9FAFB; /* gray-50 */
  }
  .input-field::placeholder {
    color: #9CA3AF; /* gray-400 */
  }
  .input-field:focus {
    outline: none;
    --tw-ring-color: #A78BFA; /* purple-500 */
    border-color: #A78BFA; /* purple-500 */
    background-color: white;
  }
  .form-label {
    display: block;
    font-size: 0.75rem; /* xs */
    font-weight: 500; /* medium */
    color: #374151; /* gray-700 */
    margin-bottom: 0.25rem;
  }
  .social-button {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.75rem;
    border-radius: 0.75rem; /* xl */
    font-size: 0.875rem; /* sm */
    font-weight: 500; /* medium */
    color: #374151; /* gray-700 */
    background-color: #F3F4F6; /* gray-100 */
  }
  .social-button:hover {
    background-color: #E5E7EB; /* gray-200 */
  }
  .social-button:disabled {
    opacity: 0.5;
  }
  .primary-button {
    width: 100%;
    display: flex;
    justify-content: center;
    padding: 0.75rem 1rem;
    border-width: 1px;
    border-color: transparent;
    border-radius: 0.75rem; /* xl */
    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); /* sm */
    font-size: 0.875rem; /* sm */
    font-weight: 500; /* medium */
    color: white;
    background-color: #1F2937; /* gray-900 */
  }
  .primary-button:hover {
    background-color: black;
  }
  .primary-button:focus {
    outline: none;
    box-shadow: 0 0 0 2px white, 0 0 0 4px #4B5563; /* ring-offset-2 ring-gray-700 */
  }
  .primary-button:disabled {
    background-color: #9CA3AF; /* gray-400 */
  }
  .secondary-button {
    width: 100%;
    display: flex;
    justify-content: center;
    padding: 0.75rem 1rem;
    border-width: 1px;
    border-color: #D1D5DB; /* gray-300 */
    border-radius: 0.75rem; /* xl */
    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); /* sm */
    font-size: 0.875rem; /* sm */
    font-weight: 500; /* medium */
    color: #374151; /* gray-700 */
    background-color: white;
  }
  .secondary-button:hover {
    background-color: #F9FAFB; /* gray-50 */
  }
  .secondary-button:disabled {
    opacity: 0.5;
  }
  .carousel-nav-button {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    background-color: rgba(0,0,0,0.3);
    color: white;
    padding: 0.5rem;
    border-radius: 9999px; /* full */
  }
  .carousel-nav-button:hover {
    background-color: rgba(0,0,0,0.5);
  }
  .carousel-nav-button:focus {
    outline: none;
    box-shadow: 0 0 0 2px white;
  }
`;

