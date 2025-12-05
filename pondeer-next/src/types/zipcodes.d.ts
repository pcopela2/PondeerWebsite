declare module 'zipcodes' {
  interface ZipLookupResult {
    zip: string;
    city: string;
    state: string;
    country: string;
    latitude: number;
    longitude: number;
  }

  const zipcodes: {
    lookup(zip: string | number): ZipLookupResult | undefined;
    radius(zip: string | number, radius: number): string[];
  };

  export default zipcodes;
}

