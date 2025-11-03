// =============================================================================
// TYPE DEFINITIONS FOR PONDEER
// =============================================================================
// This file contains TypeScript type definitions used throughout the application
// These types ensure type safety and better IDE autocomplete

// Re-export Prisma generated types for convenience
// These are automatically generated from your Prisma schema
export type {
  User,
  UserRole,
  Merchant,
  MerchantStatus,
  Store,
  StoreStatus,
  Product,
  ProductCategory,
  ProductStatus,
  Order,
  OrderStatus,
  OrderItem,
  Session,
  WebhookLog,
  PageConfig,
  PageType,
} from '@prisma/client';

// =============================================================================
// AUTHENTICATION TYPES
// =============================================================================

/**
 * JWT Payload - Data stored inside the JWT token
 * This is what gets encoded and decoded when validating user sessions
 */
export interface JWTPayload {
  userId: string;      // Unique user identifier
  email: string;       // User's email address
  role: string;        // User's role (USER, STORE_OWNER, ADMIN, GUEST)
  iat?: number;        // Issued at timestamp (automatically added by JWT)
  exp?: number;        // Expiration timestamp (automatically added by JWT)
}

/**
 * Current User - Sanitized user object without sensitive data
 * This is what gets returned to the client (no password hash!)
 */
export interface CurrentUser {
  id: string;
  email: string;
  role: string;
  firstName?: string | null;
  lastName?: string | null;
  createdAt: Date;
}

/**
 * Login Credentials - Data sent when user logs in
 */
export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * Registration Data - Data sent when user registers
 */
export interface RegisterData {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role?: 'USER' | 'STORE_OWNER'; // Can't register as ADMIN
}

// =============================================================================
// API RESPONSE TYPES
// =============================================================================

/**
 * Standard API Success Response
 * All successful API responses should follow this structure
 */
export interface ApiSuccess<T = any> {
  success: true;
  data: T;
  message?: string;
}

/**
 * Standard API Error Response
 * All error API responses should follow this structure
 */
export interface ApiError {
  success: false;
  error: string;
  details?: any;
  statusCode?: number;
}

/**
 * API Response - Can be either success or error
 */
export type ApiResponse<T = any> = ApiSuccess<T> | ApiError;

// =============================================================================
// SHOPIFY TYPES
// =============================================================================

/**
 * Shopify OAuth Parameters
 * Query parameters sent during Shopify OAuth flow
 */
export interface ShopifyOAuthParams {
  shop: string;           // e.g., "mystore.myshopify.com"
  code?: string;          // Authorization code (in callback)
  state?: string;         // CSRF protection token
  timestamp?: string;     // Request timestamp
  hmac?: string;          // HMAC signature for verification
}

/**
 * Shopify Access Token Response
 * Response from Shopify when exchanging code for access token
 */
export interface ShopifyAccessTokenResponse {
  access_token: string;
  scope: string;
}

/**
 * Shopify Shop Information
 * Basic shop details from Shopify Admin API
 */
export interface ShopifyShopInfo {
  id: number;
  name: string;
  email: string;
  domain: string;
  myshopify_domain: string;
  address1?: string;
  city?: string;
  province?: string;
  zip?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}

/**
 * Shopify Product (from Admin API)
 * Simplified product structure from Shopify
 */
export interface ShopifyProduct {
  id: number;
  title: string;
  body_html?: string;
  handle: string;
  product_type?: string;
  tags?: string;
  status: string;
  variants: ShopifyVariant[];
  images: ShopifyImage[];
  created_at: string;
  updated_at: string;
}

/**
 * Shopify Product Variant
 * Different variations of a product (size, color, etc.)
 */
export interface ShopifyVariant {
  id: number;
  product_id: number;
  title: string;
  price: string;
  compare_at_price?: string;
  inventory_quantity?: number;
  sku?: string;
  weight?: number;
}

/**
 * Shopify Product Image
 */
export interface ShopifyImage {
  id: number;
  product_id: number;
  src: string;
  alt?: string;
}

/**
 * Shopify Webhook Payload
 * Structure of incoming webhook data
 */
export interface ShopifyWebhookPayload {
  id: number;
  [key: string]: any; // Webhook payloads vary by topic
}

// =============================================================================
// CART & CHECKOUT TYPES
// =============================================================================

/**
 * Cart Item - Product added to shopping cart
 * Extends Product with quantity information
 */
export interface CartItem {
  id: string;
  storeId: string;
  storeName: string;
  title: string;
  price: number;
  imageUrl?: string;
  quantity: number;
  inventoryQty?: number;
  category: string;
}

/**
 * Grouped Cart - Cart items organized by store
 * Used for multi-store checkout flow
 */
export interface GroupedCart {
  [storeId: string]: {
    storeName: string;
    items: CartItem[];
    subtotal: number;
  };
}

/**
 * Checkout Request - Data sent to create checkout session
 */
export interface CheckoutRequest {
  storeId: string;
  items: {
    productId: string;
    variantId?: string;
    quantity: number;
  }[];
}

/**
 * Checkout Response - Returned after creating checkout
 */
export interface CheckoutResponse {
  checkoutUrl: string;    // URL to Shopify checkout page
  storeId: string;
  storeName: string;
}

// =============================================================================
// SEARCH TYPES
// =============================================================================

/**
 * Search Query Parameters
 * Parameters for product search
 */
export interface SearchParams {
  q?: string;               // Search term
  categories?: string[];    // Filter by categories
  storeIds?: string[];      // Filter by stores
  minPrice?: number;        // Minimum price
  maxPrice?: number;        // Maximum price
  latitude?: number;        // User location for radius search
  longitude?: number;       // User location for radius search
  radius?: number;          // Search radius in miles
  page?: number;            // Page number for pagination
  limit?: number;           // Results per page
}

/**
 * Search Result - Product in search results
 */
export interface SearchResult {
  id: string;
  storeId: string;
  storeName: string;
  title: string;
  description?: string;
  price: number;
  compareAtPrice?: number;
  imageUrl?: string;
  category: string;
  tags: string[];
  distance?: number;        // Distance from user (if location provided)
}

/**
 * Search Response - Results from search API
 */
export interface SearchResponse {
  results: SearchResult[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// =============================================================================
// LOCATION TYPES
// =============================================================================

/**
 * Geographic Coordinates
 */
export interface Coordinates {
  latitude: number;
  longitude: number;
}

/**
 * Shipping Address
 */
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

// =============================================================================
// FORM VALIDATION TYPES
// =============================================================================

/**
 * Form Field Error
 */
export interface FormError {
  field: string;
  message: string;
}

/**
 * Store Onboarding Form Data
 */
export interface StoreOnboardingData {
  shopDomain: string;       // e.g., "mystore.myshopify.com"
  name: string;             // Display name
  description?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  stateOrProvince?: string;
  postalCode?: string;
  country?: string;
  categories?: string[];
}

// =============================================================================
// ADMIN DASHBOARD TYPES
// =============================================================================

/**
 * Dashboard Statistics
 */
export interface DashboardStats {
  totalMerchants: number;
  totalStores: number;
  totalProducts: number;
  totalUsers: number;
  activeOrders: number;
  revenueThisMonth: number;
}

/**
 * Webhook Log with Merchant Info
 */
export interface WebhookLogWithMerchant {
  id: string;
  merchantId: string;
  shopDomain: string;
  storeName: string;
  topic: string;
  processed: boolean;
  error?: string | null;
  createdAt: Date;
}

// =============================================================================
// UTILITY TYPES
// =============================================================================

/**
 * Paginated Response - Generic pagination wrapper
 */
export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

/**
 * Sort Options
 */
export interface SortOption {
  field: string;
  direction: 'asc' | 'desc';
}

// =============================================================================
// PAGE BUILDER TYPES
// =============================================================================

// Available section types in the page builder
export type SectionType = 
  | 'hero_banner'
  | 'product_grid'
  | 'product_carousel'
  | 'text_block'
  | 'image_gallery'
  | 'category_showcase'
  | 'testimonials'
  | 'cta_block';

// Base section interface - all sections extend this
export interface BaseSection {
  id: string;                    // Unique section ID
  type: SectionType;             // Type of section
  order: number;                 // Order in the page (for sorting)
  settings: Record<string, any>; // Section-specific settings
}

// Hero Banner Section
export interface HeroBannerSection extends BaseSection {
  type: 'hero_banner';
  settings: {
    title: string;
    subtitle?: string;
    backgroundImage?: string;
    ctaText?: string;
    ctaLink?: string;
    alignment: 'left' | 'center' | 'right';
    height: 'small' | 'medium' | 'large';
  };
}

// Product Grid Section
export interface ProductGridSection extends BaseSection {
  type: 'product_grid';
  settings: {
    title?: string;
    productIds: string[];  // Selected product IDs
    columns: 2 | 3 | 4 | 5 | 6;
    showPrice: boolean;
    showAddToCart: boolean;
  };
}

// Product Carousel Section
export interface ProductCarouselSection extends BaseSection {
  type: 'product_carousel';
  settings: {
    title?: string;
    productIds: string[];
    autoplay: boolean;
    autoplaySpeed: number; // in milliseconds
  };
}

// Text Block Section
export interface TextBlockSection extends BaseSection {
  type: 'text_block';
  settings: {
    content: string; // HTML content
    alignment: 'left' | 'center' | 'right';
    backgroundColor?: string;
    textColor?: string;
    padding: 'small' | 'medium' | 'large';
  };
}

// Image Gallery Section
export interface ImageGallerySection extends BaseSection {
  type: 'image_gallery';
  settings: {
    images: Array<{
      url: string;
      alt?: string;
      link?: string;
    }>;
    columns: 2 | 3 | 4;
    aspectRatio: '1:1' | '4:3' | '16:9';
  };
}

// Category Showcase Section
export interface CategoryShowcaseSection extends BaseSection {
  type: 'category_showcase';
  settings: {
    title?: string;
    categories: Array<{
      category: string;
      image?: string;
      productCount?: number;
    }>;
    layout: 'grid' | 'carousel';
  };
}

// Testimonials Section
export interface TestimonialsSection extends BaseSection {
  type: 'testimonials';
  settings: {
    title?: string;
    testimonials: Array<{
      text: string;
      author: string;
      role?: string;
      avatar?: string;
      rating?: number;
    }>;
    layout: 'grid' | 'carousel';
  };
}

// CTA Block Section
export interface CTABlockSection extends BaseSection {
  type: 'cta_block';
  settings: {
    title: string;
    description?: string;
    buttonText: string;
    buttonLink: string;
    backgroundColor?: string;
    textColor?: string;
  };
}

// Union type of all section types
export type PageSection = 
  | HeroBannerSection
  | ProductGridSection
  | ProductCarouselSection
  | TextBlockSection
  | ImageGallerySection
  | CategoryShowcaseSection
  | TestimonialsSection
  | CTABlockSection;

// Complete page configuration
export interface PageConfiguration {
  sections: PageSection[];
  settings: {
    backgroundColor?: string;
    maxWidth?: 'full' | 'container';
    fontFamily?: string;
  };
}

// Page builder state
export interface PageBuilderState {
  config: PageConfiguration;
  selectedSectionId: string | null;
  isDirty: boolean;
  isSaving: boolean;
}
