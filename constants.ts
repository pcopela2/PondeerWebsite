
import { StoreConfig, User } from './types';

export const INITIAL_STORE_CONFIGS: StoreConfig[] = [
  {
    id: 'store1',
    name: 'Fashion Forward (Platform)',
    mockApiUrl: 'https://fashion-forward.example.com/api',
    mockApiKey: 'ff_mock_key_123',
    latitude: 40.7128, // NYC
    longitude: -74.0060,
    storeImageUrl: 'https://picsum.photos/seed/fashionstore/1200/300',
    storeDescription: 'Discover the latest trends in apparel and accessories. Fashion Forward brings you runway styles at affordable prices.',
  },
  {
    id: 'store2',
    name: 'Gadget Galaxy (Platform)',
    mockApiUrl: 'https://gadget-galaxy.example.com/api',
    mockApiKey: 'gg_mock_key_456',
    latitude: 37.7749, // San Francisco
    longitude: -122.4194,
    storeImageUrl: 'https://picsum.photos/seed/gadgetstore/1200/300',
    storeDescription: 'Your universe of cutting-edge electronics and cool gadgets. Explore the future of tech with Gadget Galaxy.',
  },
  {
    id: 'store3',
    name: 'Home Harmony (Platform)',
    mockApiUrl: 'https://home-harmony.example.com/api',
    mockApiKey: 'hh_mock_key_789',
    latitude: 41.8781, // Chicago
    longitude: -87.6298,
    storeImageUrl: 'https://picsum.photos/seed/homestore/1200/300',
    storeDescription: 'Create your perfect living space with Home Harmony. Quality furniture, decor, and essentials for a beautiful home.',
  },
];

// --- For Auth Simulation ---
export const MOCK_USER_DB_KEY = 'pondeer_userDB';
export const MOCK_ORDERS_DB_KEY = 'pondeer_ordersDB'; // New key for orders

// Define users with plain text passwords for easy setup in simulation.
// AuthContext will "hash" them before storing in its simulated DB.
export const PREDEFINED_USERS_WITH_PASSWORDS = [
  { id: 'admin001', email: 'admin@example.com', password: 'adminpassword', role: 'admin' as const },
  { id: 'user001', email: 'user@example.com', password: 'userpassword', role: 'user' as const },
  { id: 'owner001', email: 'owner@example.com', password: 'ownerpassword', role: 'store_owner' as const },
];

// This is what AuthContext will effectively use/create after "hashing"
export const PREDEFINED_USERS: (Omit<User, 'passwordHash' | 'ownedStoreId'> & { password: string })[] = PREDEFINED_USERS_WITH_PASSWORDS;

// For LocationContext
export const DEFAULT_SHOPPING_RADIUS_MILES = 25;
export const ALL_US_RADIUS_VALUE = -1; // Special value to signify "All US"
// Approx. center of continental USA (Lebanon, Kansas)
export const DEFAULT_LOCATION = { latitude: 39.8283, longitude: -98.5795 };