import Typesense from 'typesense';
import type { Product } from '@prisma/client';
import type { SearchParams, SearchResult, SearchResponse } from '@/types';

const isTypesenseConfigured =
  process.env.TYPESENSE_HOST &&
  process.env.TYPESENSE_API_KEY;

let typesenseClient: Typesense.Client | null = null;

if (isTypesenseConfigured) {
  typesenseClient = new Typesense.Client({
    nodes: [
      {
        host: process.env.TYPESENSE_HOST!,
        port: parseInt(process.env.TYPESENSE_PORT || '443'),
        protocol: process.env.TYPESENSE_PROTOCOL || 'https',
      },
    ],
    apiKey: process.env.TYPESENSE_API_KEY!,
    connectionTimeoutSeconds: 2,
  });
} else {
  console.warn('Typesense is not configured. Search functionality will not work.');
}

const PRODUCTS_COLLECTION = 'products';

export const productsCollectionSchema = {
  name: PRODUCTS_COLLECTION,
  fields: [
    { name: 'title', type: 'string', facet: false },
    { name: 'description', type: 'string', facet: false, optional: true },
    { name: 'handle', type: 'string', facet: false },
    { name: 'storeId', type: 'string', facet: true },
    { name: 'storeName', type: 'string', facet: true },
    { name: 'category', type: 'string', facet: true },
    { name: 'status', type: 'string', facet: true },
    { name: 'price', type: 'float', facet: false },
    { name: 'tags', type: 'string[]', facet: true, optional: true },
    { name: 'storeLatitude', type: 'float', optional: true },
    { name: 'storeLongitude', type: 'float', optional: true },
    { name: 'purchaseCount', type: 'int32', facet: false },
    { name: 'dateAdded', type: 'int64', facet: false },
    { name: 'imageUrl', type: 'string', facet: false, optional: true },
    { name: 'inventoryQty', type: 'int32', facet: false, optional: true },
  ],
  default_sorting_field: 'purchaseCount',
};

export async function initializeSearchCollection(): Promise<void> {
  if (!typesenseClient) {
    throw new Error('Typesense client not initialized');
  }
  
  try {
    await typesenseClient.collections(PRODUCTS_COLLECTION).retrieve();
    console.log('Search collection already exists');
  } catch (error: any) {
    if (error.httpStatus === 404) {
      await typesenseClient.collections().create(productsCollectionSchema);
      console.log('Search collection created successfully');
    } else {
      throw error;
    }
  }
}

function productToSearchDocument(
  product: Product,
  storeName: string,
  storeLatLng?: { latitude: number; longitude: number }
) {
  return {
    id: product.id,
    title: product.title,
    description: product.description || '',
    handle: product.handle,
    storeId: product.storeId,
    storeName: storeName,
    category: product.category,
    status: product.status,
    price: product.price,
    tags: product.tags,
    purchaseCount: product.purchaseCount,
    dateAdded: Math.floor(new Date(product.dateAdded).getTime() / 1000),
    imageUrl: product.imageUrl || undefined,
    inventoryQty: product.inventoryQty || undefined,
    storeLatitude: storeLatLng?.latitude,
    storeLongitude: storeLatLng?.longitude,
  };
}

export async function indexProduct(
  product: Product,
  storeName: string,
  storeLatLng?: { latitude: number; longitude: number }
): Promise<void> {
  if (!typesenseClient) {
    console.warn('Typesense not configured, skipping product indexing');
    return;
  }
  
  try {
    const document = productToSearchDocument(product, storeName, storeLatLng);
    
    await typesenseClient
      .collections(PRODUCTS_COLLECTION)
      .documents()
      .upsert(document);
  } catch (error) {
    console.error('Error indexing product:', error);
    throw error;
  }
}

export async function bulkIndexProducts(
  products: Array<{
    product: Product;
    storeName: string;
    storeLatLng?: { latitude: number; longitude: number };
  }>
): Promise<void> {
  if (!typesenseClient) {
    console.warn('Typesense not configured, skipping bulk indexing');
    return;
  }
  
  try {
    const documents = products.map((p) =>
      productToSearchDocument(p.product, p.storeName, p.storeLatLng)
    );
    
    const batchSize = 100;
    for (let i = 0; i < documents.length; i += batchSize) {
      const batch = documents.slice(i, i + batchSize);
      
      await typesenseClient
        .collections(PRODUCTS_COLLECTION)
        .documents()
        .import(batch, { action: 'upsert' });
    }
    
    console.log(`Indexed ${documents.length} products`);
  } catch (error) {
    console.error('Error bulk indexing products:', error);
    throw error;
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  if (!typesenseClient) {
    console.warn('Typesense not configured, skipping product deletion');
    return;
  }
  
  try {
    await typesenseClient
      .collections(PRODUCTS_COLLECTION)
      .documents(productId)
      .delete();
  } catch (error: any) {
    if (error.httpStatus !== 404) {
      console.error('Error deleting product from search:', error);
      throw error;
    }
  }
}

export async function searchProducts(
  params: SearchParams
): Promise<SearchResponse> {
  if (!typesenseClient) {
    throw new Error('Typesense is not configured');
  }
  
  try {
    const {
      q = '*',
      categories = [],
      storeIds = [],
      minPrice,
      maxPrice,
      latitude,
      longitude,
      radius,
      page = 1,
      limit = 20,
    } = params;
    
    const filters: string[] = [];
    
    filters.push('status:=ACTIVE');
    
    if (categories.length > 0) {
      const categoryFilter = categories.map((c) => `category:=${c}`).join(' || ');
      filters.push(`(${categoryFilter})`);
    }
    
    if (storeIds.length > 0) {
      const storeFilter = storeIds.map((s) => `storeId:=${s}`).join(' || ');
      filters.push(`(${storeFilter})`);
    }
    
    if (minPrice !== undefined || maxPrice !== undefined) {
      const min = minPrice ?? 0;
      const max = maxPrice ?? 999999;
      filters.push(`price:[${min}..${max}]`);
    }
    
    const searchParameters: any = {
      q: q,
      query_by: 'title,description,tags',
      filter_by: filters.join(' && '),
      sort_by: 'purchaseCount:desc',
      page: page,
      per_page: limit,
    };
    
    if (latitude && longitude && radius) {
      const radiusMeters = radius * 1609.34;
      
      searchParameters.filter_by += ` && storeLatitude:${latitude} && storeLongitude:${longitude}`;
      searchParameters.sort_by = `_geopoint(${latitude},${longitude}):asc,${searchParameters.sort_by}`;
      searchParameters.radius_km = radiusMeters / 1000;
    }
    
    const searchResult = await typesenseClient
      .collections(PRODUCTS_COLLECTION)
      .documents()
      .search(searchParameters);
    
    const results: SearchResult[] = (searchResult.hits || []).map((hit: any) => {
      const doc = hit.document;
      
      let distance: number | undefined;
      if (latitude && longitude && doc.storeLatitude && doc.storeLongitude) {
        distance = calculateDistance(
          latitude,
          longitude,
          doc.storeLatitude,
          doc.storeLongitude
        );
      }
      
      return {
        id: doc.id,
        storeId: doc.storeId,
        storeName: doc.storeName,
        title: doc.title,
        description: doc.description,
        price: doc.price,
        imageUrl: doc.imageUrl,
        category: doc.category,
        tags: doc.tags || [],
        distance,
      };
    });
    
    const total = searchResult.found || 0;
    
    return {
      results,
      total,
      page,
      limit,
      hasMore: page * limit < total,
    };
  } catch (error) {
    console.error('Error searching products:', error);
    throw error;
  }
}

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 3959;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 10) / 10;
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function getSearchClient(): Typesense.Client | null {
  return typesenseClient;
}
