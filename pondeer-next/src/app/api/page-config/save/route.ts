import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireAuth, requireRole } from '@/lib/auth';
import type { ApiSuccess, ApiError, PageConfiguration } from '@/types';

// POST /api/page-config/save
export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const { pageType, storeId, config, isPublished, title, slug } = body;

    // Validate inputs
    if (!pageType || !config) {
      const errorResponse: ApiError = {
        success: false,
        error: 'pageType and config are required',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // Authorization checks
    if (pageType === 'HOME') {
      // Only admins can edit homepage
      await requireRole('ADMIN');
    } else if (pageType === 'STORE_PAGE') {
      // Store owners can only edit their own store pages
      if (user.role !== 'ADMIN') {
        const merchant = await prisma.merchant.findUnique({
          where: { userId: user.id },
          include: { stores: true },
        });

        const ownsStore = merchant?.stores.some(s => s.id === storeId);
        if (!ownsStore) {
          const errorResponse: ApiError = {
            success: false,
            error: 'Not authorized to edit this store page',
            statusCode: 403,
          };
          return NextResponse.json(errorResponse, { status: 403 });
        }
      }
    }

    // Upsert page configuration
    const pageConfig = await prisma.pageConfig.upsert({
      where: {
        pageType_storeId: {
          pageType: pageType as 'HOME' | 'STORE_PAGE',
          storeId: storeId || null,
        },
      },
      create: {
        pageType: pageType as 'HOME' | 'STORE_PAGE',
        storeId: storeId || null,
        config: config as any,
        isPublished: isPublished || false,
        title: title || 'Untitled Page',
        slug: slug || null,
      },
      update: {
        config: config as any,
        isPublished: isPublished !== undefined ? isPublished : undefined,
        title: title || undefined,
        slug: slug || undefined,
      },
    });

    const successResponse: ApiSuccess = {
      success: true,
      data: { pageConfig },
      message: 'Page configuration saved successfully',
    };

    return NextResponse.json(successResponse);
  } catch (error: any) {
    console.error('Error saving page config:', error);

    if (error.message === 'Authentication required' || error.message?.includes('Not authorized')) {
      const errorResponse: ApiError = {
        success: false,
        error: error.message,
        statusCode: error.message === 'Authentication required' ? 401 : 403,
      };
      return NextResponse.json(errorResponse, { status: errorResponse.statusCode });
    }

    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to save page configuration',
      statusCode: 500,
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}
