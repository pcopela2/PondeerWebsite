// Reason: Centralized helpers make it easier to swap providers and keep address lookups consistent across the app.
export interface AddressSuggestion {
  id: string;
  primaryText: string;
  secondaryText?: string;
  latitude: number;
  longitude: number;
  type: 'address' | 'postcode';
}

const NOMINATIM_ENDPOINT = 'https://nominatim.openstreetmap.org/search';

const COMMON_FETCH_OPTIONS: RequestInit = {
  headers: {
    'Accept-Language': 'en-US,en;q=0.9',
    'Accept': 'application/json',
  },
};

const EARTH_RADIUS_MILES = 3958.8;

function parseSuggestion(raw: any): AddressSuggestion {
  return {
    id: String(raw.place_id),
    primaryText: raw.address?.house_number && raw.address?.road
      ? `${raw.address.house_number} ${raw.address.road}`
      : raw.address?.road || raw.display_name?.split(',')[0] || 'Unknown',
    secondaryText: raw.display_name
      ? raw.display_name.split(',').slice(1).join(', ').trim()
      : undefined,
    latitude: Number(raw.lat),
    longitude: Number(raw.lon),
    type: raw.type === 'postcode' ? 'postcode' : 'address',
  };
}

export async function fetchAddressSuggestions(query: string): Promise<AddressSuggestion[]> {
  if (!query || query.trim().length < 3) {
    return [];
  }

  const url = `${NOMINATIM_ENDPOINT}?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=6&countrycodes=us`;
  const response = await fetch(url, {
    ...COMMON_FETCH_OPTIONS,
    headers: {
      ...COMMON_FETCH_OPTIONS.headers,
      'User-Agent': 'PondeerApp/1.0 (+https://pondeer.example.com)',
    },
  });

  if (!response.ok) {
    throw new Error('Address lookup failed');
  }

  const payload = await response.json();
  if (!Array.isArray(payload)) {
    return [];
  }

  return payload.map(parseSuggestion);
}

export async function geocodeAddress(address: string): Promise<AddressSuggestion | null> {
  const suggestions = await fetchAddressSuggestions(address);
  return suggestions[0] ?? null;
}

export function milesToEarthRadians(radiusMiles: number): number {
  return radiusMiles / EARTH_RADIUS_MILES;
}

