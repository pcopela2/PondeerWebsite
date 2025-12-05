import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const address = request.nextUrl.searchParams.get('address');
  if (!address || address.trim().length < 3) {
    return NextResponse.json({ result: null }, { status: 400 });
  }

  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ result: null }, { status: 200 });
  }

  const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
  url.searchParams.set('address', address);
  url.searchParams.set('key', apiKey);
  url.searchParams.set('components', 'country:US');

  const response = await fetch(url.toString());
  if (!response.ok) {
    return NextResponse.json({ result: null }, { status: response.status });
  }

  const data = await response.json();
  const first = data.results?.[0];
  if (!first) {
    return NextResponse.json({ result: null });
  }

  return NextResponse.json({
    result: {
      formattedAddress: first.formatted_address,
      latitude: first.geometry.location.lat,
      longitude: first.geometry.location.lng,
    },
  });
}


