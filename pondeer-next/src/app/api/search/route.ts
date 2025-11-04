import { NextResponse } from 'next/server';
import { searchProducts } from '@/lib/search';
import type { SearchParams, ApiSuccess, ApiError } from '@/types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    
    const q = searchParams.get('q') || undefined;
    
    const categoriesParam = searchParams.get('categories');
    const categories = categoriesParam
      ? categoriesParam.split(',').map((c) => c.trim())
      : undefined;
    
    const storeIdsParam = searchParams.get('storeIds');
    const storeIds = storeIdsParam
      ? storeIdsParam.split(',').map((s) => s.trim())
      : undefined;
    
    const minPriceParam = searchParams.get('minPrice');
    const maxPriceParam = searchParams.get('maxPrice');
    const minPrice = minPriceParam ? parseFloat(minPriceParam) : undefined;
    const maxPrice = maxPriceParam ? parseFloat(maxPriceParam) : undefined;
    
    if (minPrice !== undefined && isNaN(minPrice)) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Invalid minPrice parameter',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }
    
    if (maxPrice !== undefined && isNaN(maxPrice)) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Invalid maxPrice parameter',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }
    
    const latitudeParam = searchParams.get('latitude');
    const longitudeParam = searchParams.get('longitude');
    const radiusParam = searchParams.get('radius');
    
    let latitude: number | undefined;
    let longitude: number | undefined;
    let radius: number | undefined;
    
    if (latitudeParam || longitudeParam || radiusParam) {
      if (!latitudeParam || !longitudeParam || !radiusParam) {
        const errorResponse: ApiError = {
          success: false,
          error: 'latitude, longitude, and radius must all be provided together',
          statusCode: 400,
        };
        return NextResponse.json(errorResponse, { status: 400 });
      }
      
      latitude = parseFloat(latitudeParam);
      longitude = parseFloat(longitudeParam);
      radius = parseFloat(radiusParam);
      
      if (isNaN(latitude) || isNaN(longitude) || isNaN(radius)) {
        const errorResponse: ApiError = {
          success: false,
          error: 'Invalid location parameters',
          statusCode: 400,
        };
        return NextResponse.json(errorResponse, { status: 400 });
      }
    }
    
    const pageParam = searchParams.get('page');
    const limitParam = searchParams.get('limit');
    
    const page = pageParam ? parseInt(pageParam) : 1;
    const limit = limitParam ? Math.min(parseInt(limitParam), 100) : 20;
    
    const searchParamsObj: SearchParams = {
      q,
      categories,
      storeIds,
      minPrice,
      maxPrice,
      latitude,
      longitude,
      radius,
      page,
      limit,
    };
    
    let searchResults;
    try {
      searchResults = await searchProducts(searchParamsObj);
    } catch (searchError: any) {
      if (searchError.message?.includes('not configured') || searchError.code === 'ENOTFOUND') {
        const successResponse: ApiSuccess = {
          success: true,
          data: {
            results: [],
            total: 0,
            page: 1,
            limit: 20,
            hasMore: false,
          },
        };
        return NextResponse.json(successResponse, { status: 200 });
      }
      throw searchError;
    }
    
    const successResponse: ApiSuccess = {
      success: true,
      data: searchResults,
    };
    
    return NextResponse.json(successResponse, { status: 200 });
  } catch (error: any) {
    console.error('Search error:', error);
    
    if (error.message?.includes('not configured') || error.code === 'ENOTFOUND') {
      const successResponse: ApiSuccess = {
        success: true,
        data: {
          results: [],
          total: 0,
          page: 1,
          limit: 20,
          hasMore: false,
        },
      };
      return NextResponse.json(successResponse, { status: 200 });
    }
    
    const errorResponse: ApiError = {
      success: false,
      error: 'Search failed. Please try again.',
      statusCode: 500,
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
