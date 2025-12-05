import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const placeId = request.nextUrl.searchParams.get('placeId');
  if (!placeId) {
    return NextResponse.json({ result: null }, { status: 400 });
  }

  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ result: null }, { status: 200 });
  }

  const url = new URL('https://maps.googleapis.com/maps/api/place/details/json');
  url.searchParams.set('place_id', placeId);
  url.searchParams.set('fields', 'formatted_address,geometry/location');
  url.searchParams.set('key', apiKey);

  const response = await fetch(url.toString());
  if (!response.ok) {
    return NextResponse.json({ result: null }, { status: response.status });
  }

  const data = await response.json();
  const location = data.result?.geometry?.location;
  if (!location) {
    return NextResponse.json({ result: null });
  }

  return NextResponse.json({
    result: {
      formattedAddress: data.result.formatted_address,
      latitude: location.lat,
      longitude: location.lng,
    },
  });
}


