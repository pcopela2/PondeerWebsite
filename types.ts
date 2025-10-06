export type ProductCategory = "Electronics" | "Apparel" | "Home Goods" | "Books" | "Sports & Outdoors" | "Toys & Games" | "Beauty & Health" | "Automotive" | "Grocery" | "Other";

export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  description: string;
  storeSource: string; // To identify the origin store
  storeId?: string; // More specific ID of the store
  isVisible?: boolean; // For store owner to show/hide product
  inventoryQuantity?: number; // For store owner to manage stock
  weight?: number; // For shipping calculations
  category: ProductCategory; // New: Product category
  dateAdded: string; // New: ISO string for when the product was added
  // For simulation of "Hot items" or "Most Purchased"
  tags?: string[]; // e.g., ['hot', 'new_arrival', 'best_seller']
  purchaseCount?: number; // Simulated purchase count
}

export interface CartItem extends Product {
  quantity: number; // Quantity in cart
}

export interface StoreConfig {
  id: string; // Unique ID for the store config
  name: string;
  // These are for simulation purposes and won't be used for actual API calls
  mockApiUrl: string;
  mockApiKey: string;
  ownerId?: string; // Link to the User ID of the store owner
  latitude?: number; // New: For store location
  longitude?: number; // New: For store location
  storeImageUrl?: string; // New: URL for store banner/logo
  storeDescription?: string; // New: Short blurb about the store
  // New fields for store owner onboarding
  addressLine1?: string;
  city?: string;
  stateOrProvince?: string;
  postalCode?: string;
  country?: string;
  productCategoriesOffered?: ProductCategory[];
}

// --- Authentication Types ---
export type UserRole = 'guest' | 'user' | 'admin' | 'store_owner';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  passwordHash?: string; // Only for simulation, store hashed passwords securely on a backend
  ownedStoreId?: string; // Link to the StoreConfig ID if the user is a store_owner
  // Basic profile info - for future expansion
  firstName?: string;
  lastName?: string;
}

// --- Order Management Types ---
export interface OrderItem extends Product { // Product already includes category and dateAdded
  quantity: number;
  priceAtPurchase: number; // Price of the item when the order was placed
}

export interface ShippingAddress {
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  stateOrProvince: string;
  postalCode: string;
  country: string;
  phoneNumber?: string;
}

export interface PaymentDetails { // All fields are for simulation display only
  cardholderName: string;
  cardNumberMasked: string; // e.g., "************1234"
  expiryDate: string; // e.g., "MM/YY"
  paymentMethodType: string; // e.g., "Visa"
}
export interface Order {
  id: string; // Unique order ID
  userId: string; // ID of the user who placed the order
  items: OrderItem[];
  totalAmount: number;
  orderDate: string; // ISO string format
  shippingAddress: ShippingAddress;
  paymentDetails: PaymentDetails; // Simulated
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Completed'; // Order status
}

// For Gemini Service recommendations
export interface ProductRecommendation {
  productId: string;
  justification: string;
}