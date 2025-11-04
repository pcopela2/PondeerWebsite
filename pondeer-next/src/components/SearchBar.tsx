'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { MagnifyingGlassIcon, BuildingStorefrontIcon, CubeIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { debounce } from '@/utils/debounce';

interface SearchBarProps {
  formId?: string;
}

const MAX_PREVIEW_RESULTS = 7;
const MIN_SEARCH_LENGTH = 2;
const DEBOUNCE_DELAY = 300;

export default function SearchBar({ formId }: SearchBarProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [previewResults, setPreviewResults] = useState<any[]>([]);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const performSearch = useCallback(async (term: string) => {
    if (term.length < MIN_SEARCH_LENGTH) {
      setPreviewResults([]);
      setIsPreviewVisible(false);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(term)}&limit=${MAX_PREVIEW_RESULTS}`);
      if (res.ok) {
        const data = await res.json();
        setPreviewResults(data.data.results || []);
        setIsPreviewVisible(data.data.results.length > 0);
      }
    } catch {
      setPreviewResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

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

  const handlePreviewItemClick = (item: any) => {
    setIsPreviewVisible(false);
    setSearchTerm('');
    router.push(`/product/${item.id}`);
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
        <div className="bg-white shadow-lg rounded-md border border-gray-200 max-h-80 overflow-y-auto fixed left-4 right-4 top-[100px] z-40 lg:absolute lg:left-0 lg:right-0 lg:w-full lg:mt-1 lg:top-auto lg:z-20">
          <ul role="listbox" aria-label="Search results preview">
            {previewResults.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => handlePreviewItemClick(item)}
                  className="w-full text-left px-2 sm:px-3 md:px-4 py-3 hover:bg-purple-50 focus:outline-none focus:bg-purple-100 transition-colors"
                  role="option"
                  aria-selected="false"
                >
                  <div className="flex items-center">
                    {item.imageUrl ? 
                      <img src={item.imageUrl} alt="" className="h-8 w-8 object-cover rounded-sm mr-3 flex-shrink-0"/>
                      : <CubeIcon className="h-6 w-6 text-purple-500 mr-3 flex-shrink-0" aria-hidden="true" />
                    }
                    <div className="flex-grow min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{item.title}</p>
                      <p className="text-xs text-gray-500">
                        Product - Store: {item.storeName}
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
                  onClick={() => setIsPreviewVisible(false)}
                  className="block w-full text-left px-2 sm:px-3 md:px-4 py-3 text-sm font-medium text-purple-600 hover:bg-purple-50 focus:outline-none focus:bg-purple-100 transition-colors"
                >
                  View all results for "{searchTerm.trim()}"
                </Link>
              </li>
            )}
          </ul>
        </div>
      )}
      {isPreviewVisible && searchTerm.length >= MIN_SEARCH_LENGTH && previewResults.length === 0 && !isLoading && (
        <div className="bg-white shadow-lg rounded-md border border-gray-200 p-4 text-center fixed left-4 right-4 top-[100px] z-40 lg:absolute lg:left-0 lg:right-0 lg:w-full lg:mt-1 lg:top-auto lg:z-20">
          <p className="text-sm text-gray-500">No results found for "{searchTerm}".</p>
        </div>
      )}
    </div>
  );
}
