'use client';

// Reason: Keeping address lookups in one spot makes switching providers or adding caching far easier down the road.
export interface AddressSuggestion {
  id: string;
  primaryText: string;
  secondaryText?: string;
  placeId: string;
}

export interface GeocodeResult {
  formattedAddress: string;
  latitude: number;
  longitude: number;
}

const EARTH_RADIUS_MILES = 3958.8;

export async function fetchAddressSuggestions(query: string): Promise<AddressSuggestion[]> {
  if (!query || query.trim().length < 3) {
    return [];
  }

  const response = await fetch(`/api/places/autocomplete?input=${encodeURIComponent(query)}`);
  if (!response.ok) {
    console.warn('Autocomplete HTTP error', response.status);
    return [];
  }

  const data = await response.json();
  if (data.status && data.status !== 'OK') {
    console.warn('Autocomplete status', data.status, data.errorMessage);
    return [];
  }

  return (
    data.predictions?.map((prediction: any) => ({
      id: prediction.id,
      placeId: prediction.placeId,
      primaryText: prediction.primaryText ?? prediction.description ?? '',
      secondaryText: prediction.secondaryText ?? '',
    })) ?? []
  );
}

export async function geocodePlaceId(placeId: string): Promise<GeocodeResult | null> {
  const response = await fetch(`/api/places/details?placeId=${encodeURIComponent(placeId)}`);
  if (!response.ok) {
    return null;
  }
  const data = await response.json();
  if (!data.result) {
    return null;
  }
  return data.result as GeocodeResult;
}

export async function geocodeFreeformAddress(address: string): Promise<GeocodeResult | null> {
  const response = await fetch(`/api/places/geocode?address=${encodeURIComponent(address)}`);
  if (!response.ok) {
    return null;
  }
  const data = await response.json();
  return data.result as GeocodeResult | null;
}

export function milesToEarthRadians(radiusMiles: number): number {
  return radiusMiles / EARTH_RADIUS_MILES;
}

