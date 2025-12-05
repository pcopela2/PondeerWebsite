import { ALL_US_RADIUS_VALUE } from '@/constants';
import { calculateDistance } from './geolocation';
import { StoreConfig } from '../types';

export interface StoreWithDistance extends StoreConfig {
  distance: number;
}

type Coordinates = { latitude: number; longitude: number };

function getAnchorPoints(
  userLocation: Coordinates | null,
  activeLocations?: Coordinates[]
): Coordinates[] {
  if (activeLocations && activeLocations.length > 0) {
    return activeLocations.map(({ latitude, longitude }) => ({ latitude, longitude }));
  }
  return userLocation ? [userLocation] : [];
}

function shortestDistanceToAnchors(anchors: Coordinates[], target: Coordinates): number {
  if (anchors.length === 0) {
    return Infinity;
  }
  return Math.min(
    ...anchors.map((anchor) =>
      calculateDistance(anchor.latitude, anchor.longitude, target.latitude, target.longitude)
    )
  );
}

/**
 * Filters stores based on user location, optional active anchor points, and radius.
 */
export function filterStoresByLocation(
  stores: StoreConfig[],
  userLocation: Coordinates | null,
  radius: number,
  activeLocations?: Coordinates[]
): StoreWithDistance[] {
  if (radius === ALL_US_RADIUS_VALUE) {
    return stores.map((store) => ({
      ...store,
      distance:
        userLocation && store.latitude && store.longitude
          ? calculateDistance(userLocation.latitude, userLocation.longitude, store.latitude, store.longitude)
          : 0,
    }));
  }

  const anchors = getAnchorPoints(userLocation, activeLocations);

  if (anchors.length === 0) {
    // No anchors to measure against, show all stores but default distance to zero for stability.
    return stores.map((store) => ({ ...store, distance: 0 }));
  }

  return stores
    .filter((store) => {
      if (!store.latitude || !store.longitude) return false;
      const distance = shortestDistanceToAnchors(anchors, {
        latitude: store.latitude,
        longitude: store.longitude,
      });
      return distance <= radius;
    })
    .map((store) => ({
      ...store,
      distance: shortestDistanceToAnchors(anchors, {
        latitude: store.latitude,
        longitude: store.longitude,
      }),
    }))
    .sort((a, b) => a.distance - b.distance);
}

/**
 * Gets the IDs of stores available for shopping based on location and radius.
 */
export function getAvailableStoreIds(
  stores: StoreConfig[],
  userLocation: Coordinates | null,
  radius: number,
  activeLocations?: Coordinates[]
): string[] {
  const filteredStores = filterStoresByLocation(stores, userLocation, radius, activeLocations);
  return filteredStores.map((store) => store.id);
}

/**
 * Checks if a specific store is available for shopping based on location and radius.
 */
export function isStoreAvailable(
  store: StoreConfig,
  userLocation: Coordinates | null,
  radius: number,
  activeLocations?: Coordinates[]
): boolean {
  if (radius === ALL_US_RADIUS_VALUE) return true;
  if (!store.latitude || !store.longitude) return false;

  const anchors = getAnchorPoints(userLocation, activeLocations);
  if (anchors.length === 0) return true;

  const distance = shortestDistanceToAnchors(anchors, {
    latitude: store.latitude,
    longitude: store.longitude,
  });

  return distance <= radius;
}
