export const DEFAULT_SHOPPING_RADIUS_MILES = 25;
export const ALL_US_RADIUS_VALUE = -1;
export const DEFAULT_LOCATION = { latitude: 39.8283, longitude: -98.5795 };

export const PRODUCT_CATEGORIES = [
  'ELECTRONICS',
  'APPAREL',
  'HOME_GOODS',
  'BOOKS',
  'SPORTS_OUTDOORS',
  'TOYS_GAMES',
  'BEAUTY_HEALTH',
  'AUTOMOTIVE',
  'GROCERY',
  'OTHER',
] as const;

export const USER_ROLES = {
  GUEST: 'GUEST',
  USER: 'USER',
  STORE_OWNER: 'STORE_OWNER',
  ADMIN: 'ADMIN',
} as const;
