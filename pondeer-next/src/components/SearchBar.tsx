"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useProducts } from '../contexts/ProductContext';
import { useStores } from '../contexts/StoreContext';
import { Product, StoreConfig } from '../types';
import { MagnifyingGlassIcon, BuildingStorefrontIcon, CubeIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { debounce } from '../utils/debounce';

interface SearchResultItem {
  id: string;
  name: string;
  type: 'product' | 'store';
  data: Product | StoreConfig;
  imageUrl?: string;
}

interface SearchBarProps {
  formId?: string; // Optional form ID
}

const MAX_PREVIEW_RESULTS = 7;
const MIN_SEARCH_LENGTH = 2;
const DEBOUNCE_DELAY = 300;

const SearchBar: React.FC<SearchBarProps> = ({ formId }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [previewResults, setPreviewResults] = useState<SearchResultItem[]>([]);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const { products, isLoading: productsLoading } = useProducts();
  const { stores } = useStores();
  const router = useRouter();
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null); // Ref for the input element

  const performSearch = useCallback((term: string) => {
    if (term.length < MIN_SEARCH_LENGTH || productsLoading) {
      setPreviewResults([]);
      setIsPreviewVisible(false);
      return;
    }

    const lowerCaseTerm = term.toLowerCase();
    const orderedResults: SearchResultItem[] = [];
    const addedProductIds = new Set<string>();

    const matchedStores = stores.filter(s => 
      s.name.toLowerCase().includes(lowerCaseTerm)
    );

    matchedStores.sort((a, b) => {
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();
      if (aName === lowerCaseTerm) return -1;
      if (bName === lowerCaseTerm) return 1;
      if (aName.startsWith(lowerCaseTerm) && !bName.startsWith(lowerCaseTerm)) return -1;
      if (bName.startsWith(lowerCaseTerm) && !aName.startsWith(lowerCaseTerm)) return 1;
      return aName.localeCompare(bName);
    });

    for (const store of matchedStores) {
      if (orderedResults.length >= MAX_PREVIEW_RESULTS) break;
      if (!orderedResults.some(r => r.type === 'store' && r.id === store.id)) {
        orderedResults.push({
          id: store.id,
          name: store.name,
          type: 'store',
          data: store,
        });
      }
      if (orderedResults.length >= MAX_PREVIEW_RESULTS) break;
      
      const productsFromThisStoreFilter = (p: Product) => {
        if (store.name.toLowerCase() === lowerCaseTerm) {
          return p.storeId === store.id; 
        }
        return p.storeId === store.id && 
               (p.name.toLowerCase().includes(lowerCaseTerm) || 
                p.description.toLowerCase().includes(lowerCaseTerm));
      };

      const productsFromThisStore = products
        .filter(productsFromThisStoreFilter)
        .map(p => ({ id: p.id, name: p.name, type: 'product' as const, data: p, imageUrl: p.imageUrl }));

      for (const productItem of productsFromThisStore) {
        if (orderedResults.length >= MAX_PREVIEW_RESULTS) break;
        if (!addedProductIds.has(productItem.id)) {
          orderedResults.push(productItem);
          addedProductIds.add(productItem.id);
        }
      }
    }

    if (orderedResults.length < MAX_PREVIEW_RESULTS) {
      const otherProductMatches = products
        .filter(p => 
          (p.name.toLowerCase().includes(lowerCaseTerm) || p.description.toLowerCase().includes(lowerCaseTerm)) && 
          !addedProductIds.has(p.id)
        )
        .map(p => ({ id: p.id, name: p.name, type: 'product' as const, data: p, imageUrl: p.imageUrl }));

      for (const productItem of otherProductMatches) {
        if (orderedResults.length >= MAX_PREVIEW_RESULTS) break;
        if (!orderedResults.some(r => r.type === 'product' && r.id === productItem.id)) { 
            orderedResults.push(productItem);
        }
      }
    }
     if (orderedResults.length < MAX_PREVIEW_RESULTS) {
        for (const store of matchedStores) {
            if (orderedResults.length >= MAX_PREVIEW_RESULTS) break;
            if (!orderedResults.some(r => r.type === 'store' && r.id === store.id)) {
                orderedResults.push({
                    id: store.id,
                    name: store.name,
                    type: 'store',
                    data: store,
                });
            }
        }
    }

    setPreviewResults(orderedResults.slice(0, MAX_PREVIEW_RESULTS));
    setIsPreviewVisible(orderedResults.length > 0);

  }, [products, stores, productsLoading]);

  const debouncedSearch = useCallback(debounce(performSearch, DEBOUNCE_DELAY), [performSearch]);

  useEffect(() => {
    debouncedSearch(searchTerm);
  }, [searchTerm, debouncedSearch]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsPreviewVisible(false);
      }
    };
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsPreviewVisible(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscKey);
    };
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleInputFocus = () => {
    if (searchTerm.length >= MIN_SEARCH_LENGTH && previewResults.length > 0) {
      setIsPreviewVisible(true);
    }
  };
  
  const clearSearch = () => {
    setSearchTerm('');
    setPreviewResults([]);
    setIsPreviewVisible(false);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim().length >= MIN_SEARCH_LENGTH) {
      setIsPreviewVisible(false);
      router.push(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const handlePreviewItemClick = (item: SearchResultItem) => {
    setIsPreviewVisible(false);
    setSearchTerm(''); // Clear search term after selection
    if (item.type === 'product') {
      router.push(`/product/${item.id}`);
    } else if (item.type === 'store') {
      router.push(`/?storeFilterId=${item.id}`);
    }
  };

  return (
    <div className="relative flex-grow h-full" ref={searchContainerRef}>
      <form onSubmit={handleFormSubmit} className="relative h-full" id={formId}>
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" aria-hidden="true">
          <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
        </div>
        <input
          ref={inputRef}
          type="search"
          name="search"
          id="search-input-main" // Unique ID for label if needed
          className="block w-full h-full pl-10 pr-10 py-2 border border-gray-300 md:rounded-none leading-5 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-purple-500 focus:border-purple-500 focus:placeholder-gray-400 sm:text-sm shadow-sm"
          placeholder="Search Pondeer..."
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          aria-label="Search Pondeer"
          autoComplete="off"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={clearSearch}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
            aria-label="Clear search"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        )}
      </form>

      {isPreviewVisible && previewResults.length > 0 && (
        <div 
          className={`
            bg-white shadow-lg rounded-md border border-gray-200 max-h-80 overflow-y-auto
            fixed left-4 right-4 top-[100px] 
            z-40 
            lg:absolute lg:left-0 lg:right-0 lg:w-full lg:mt-1 lg:top-auto lg:z-20
          `}
        >
          <ul role="listbox" aria-label="Search results preview">
            {previewResults.map((item) => (
              <li key={`${item.type}-${item.id}`}>
                <button
                  onClick={() => handlePreviewItemClick(item)}
                  className="w-full text-left px-2 sm:px-3 md:px-4 py-3 hover:bg-purple-50 focus:outline-none focus:bg-purple-100 transition-colors"
                  role="option"
                  aria-selected="false"
                >
                  <div className="flex items-center">
                    {item.type === 'product' ? (
                      item.imageUrl ? 
                        <img src={item.imageUrl} alt="" className="h-8 w-8 object-cover rounded-sm mr-3 flex-shrink-0"/>
                        : <CubeIcon className="h-6 w-6 text-purple-500 mr-3 flex-shrink-0" aria-hidden="true" />
                    ) : (
                      <BuildingStorefrontIcon className="h-6 w-6 text-indigo-500 mr-3 flex-shrink-0" aria-hidden="true" />
                    )}
                    <div className="flex-grow min-w-0">
                       <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
                       <p className="text-xs text-gray-500">
                         {item.type === 'product' ? `Product - Store: ${(item.data as Product).storeSource}` : 'Store'}
                       </p>
                    </div>
                  </div>
                </button>
              </li>
            ))}
             {searchTerm.trim().length >= MIN_SEARCH_LENGTH && (
                <li>
                    <Link
                    href={`/search?q=${encodeURIComponent(searchTerm.trim())}`}
                    onClick={() => {
                        setIsPreviewVisible(false);
                        // Don't clear search term here, let the navigation happen
                    }}
                    className="block w-full text-left px-2 sm:px-3 md:px-4 py-3 text-sm font-medium text-purple-600 hover:bg-purple-50 focus:outline-none focus:bg-purple-100 transition-colors"
                    >
                    View all results for "{searchTerm.trim()}"
                    </Link>
                </li>
             )}
          </ul>
        </div>
      )}
      {isPreviewVisible && searchTerm.length >= MIN_SEARCH_LENGTH && previewResults.length === 0 && !productsLoading && (
         <div 
            className={`
              bg-white shadow-lg rounded-md border border-gray-200 p-4 text-center
              fixed left-4 right-4 top-[100px]
              z-40
              lg:absolute lg:left-0 lg:right-0 lg:w-full lg:mt-1 lg:top-auto lg:z-20
            `}
          >
            <p className="text-sm text-gray-500">No results found for "{searchTerm}".</p>
         </div>
      )}
    </div>
  );
};

export default SearchBar;