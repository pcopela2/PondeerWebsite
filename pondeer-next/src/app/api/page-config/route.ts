import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import type { ApiSuccess, ApiError } from '@/types';

// GET /api/page-config?pageType=HOME or ?storeId=xyz
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const pageType = searchParams.get('pageType');
    const storeId = searchParams.get('storeId');

    if (!pageType && !storeId) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Either pageType or storeId is required',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    const where = storeId
      ? { pageType: 'STORE_PAGE', storeId }
      : { pageType: pageType as 'HOME' | 'STORE_PAGE' };

    let pageConfig = await prisma.pageConfig.findUnique({
      where: {
        pageType_storeId: {
          pageType: where.pageType,
          storeId: where.storeId || null,
        },
      },
    });

    // If no config exists, return default configuration
    if (!pageConfig) {
      const defaultConfig = {
        sections: [],
        settings: {
          backgroundColor: '#ffffff',
          maxWidth: 'container',
        },
      };

      const successResponse: ApiSuccess = {
        success: true,
        data: {
          pageConfig: {
            id: null,
            config: defaultConfig,
            isPublished: false,
          },
        },
      };
      return NextResponse.json(successResponse);
    }

    const successResponse: ApiSuccess = {
      success: true,
      data: { pageConfig },
    };

    return NextResponse.json(successResponse);
  } catch (error) {
    console.error('Error fetching page config:', error);

    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to fetch page configuration',
      statusCode: 500,
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}
