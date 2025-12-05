import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const input = request.nextUrl.searchParams.get('input');
  if (!input || input.trim().length < 3) {
    return NextResponse.json({ predictions: [] });
  }

  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ predictions: [] });
  }

  const url = new URL('https://maps.googleapis.com/maps/api/place/autocomplete/json');
  url.searchParams.set('input', input);
  url.searchParams.set('types', 'address');
  url.searchParams.set('components', 'country:us');
  url.searchParams.set('key', apiKey);

  const response = await fetch(url.toString(), { cache: 'no-store' });
  if (!response.ok) {
    return NextResponse.json({ predictions: [], status: 'HTTP_ERROR', errorMessage: `Google responded with ${response.status}` }, { status: response.status });
  }

  const data = await response.json();
  const { status, error_message: errorMessage } = data;
  const predictions =
    data.predictions?.map((prediction: any) => ({
      id: prediction.place_id ?? prediction.reference ?? Math.random().toString(36).slice(2),
      placeId: prediction.place_id,
      description: prediction.description,
      primaryText: prediction.structured_formatting?.main_text ?? prediction.description,
      secondaryText: prediction.structured_formatting?.secondary_text ?? '',
    })) ?? [];

  return NextResponse.json({ predictions, status: status ?? 'OK', errorMessage: errorMessage ?? null });
}


