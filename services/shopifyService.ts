import { Product, StoreConfig, ProductCategory } from '../types';

// Helper to generate a simple hash from a string for unique seeding
const simpleHash = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16).slice(0, 8); // Return a short hex string
};

export const SAMPLE_CATEGORIES: ProductCategory[] = [
  "Electronics", "Apparel", "Home Goods", "Books", "Sports & Outdoors", 
  "Toys & Games", "Beauty & Health", "Automotive", "Grocery", "Other"
];

// Helper to generate mock products for a given store
const generateMockProducts = (store: StoreConfig, count: number): Product[] => {
  const products: Product[] = [];
  const seedBase = simpleHash(store.mockApiUrl + store.mockApiKey + store.id);

  const productTypes = ["Gadget", "Apparel Item", "Home Decor", "Novel", "Outdoor Gear", "Plush Toy", "Skincare", "Car Accessory", "Snack Food", "Collectible"];
  const adjectives = ["Awesome", "Fantastic", "Unique", "Elegant", "Rustic", "Modern", "Classic", "Handcrafted", "Sustainable", "Premium"];

  for (let i = 1; i <= count; i++) {
    const productType = productTypes[Math.floor(Math.random() * productTypes.length)];
    const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
    const productName = `${adjective} ${productType} ${i}`;
    
    // Assign a category
    const category = store.productCategoriesOffered && store.productCategoriesOffered.length > 0
      ? store.productCategoriesOffered[Math.floor(Math.random() * store.productCategoriesOffered.length)]
      : SAMPLE_CATEGORIES[Math.floor(Math.random() * SAMPLE_CATEGORIES.length)];

    // Simulate dateAdded (within the last year)
    const dateAdded = new Date(Date.now() - Math.floor(Math.random() * 365 * 24 * 60 * 60 * 1000)).toISOString();

    // Simulate tags and purchase count
    const tags: string[] = [];
    if (Math.random() < 0.2) tags.push('hot');
    if (Math.random() < 0.3) tags.push('new_arrival');
    if (Math.random() < 0.15) tags.push('best_seller');
    const purchaseCount = Math.floor(Math.random() * 200);


    products.push({
      id: `${store.id}-product-${i}-${seedBase.substring(0,4)}`,
      name: productName,
      price: parseFloat((Math.random() * 150 + 20).toFixed(2)),
      imageUrl: `https://picsum.photos/seed/${seedBase}${i}/400/300`,
      description: `This is a ${productName.toLowerCase()} from ${store.name}. Belongs to the ${category} category. Crafted with care and designed for quality. Perfect for those who appreciate ${adjective.toLowerCase()} items. Mock API Key Influence: ${store.mockApiKey.slice(-3)}.`,
      storeSource: store.name,
      storeId: store.id,
      isVisible: true,
      inventoryQuantity: Math.floor(Math.random() * 100) + 10,
      weight: parseFloat((Math.random() * 5 + 0.5).toFixed(2)),
      category,
      dateAdded,
      tags,
      purchaseCount,
    });
  }
  return products;
};

const mockProductDataCache: Record<string, Product[]> = {};

export const fetchProductsFromStore = async (store: StoreConfig): Promise<Product[]> => {
  await new Promise(resolve => setTimeout(resolve, Math.random() * 400 + 150));

  if (!mockProductDataCache[store.id]) {
    const productCount = Math.floor(Math.random() * 10) + 10; // 10 to 19 products per store
     mockProductDataCache[store.id] = generateMockProducts(store, productCount);
  }
  
  return mockProductDataCache[store.id] || [];
};