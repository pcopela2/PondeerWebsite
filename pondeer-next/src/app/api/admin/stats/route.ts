import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireRole } from '@/lib/auth';
import type { ApiSuccess, ApiError } from '@/types';

export async function GET(request: Request) {
  try {
    await requireRole(['ADMIN']);

    const [totalMerchants, totalProducts, totalUsers, failedWebhooks] = await Promise.all([
      prisma.merchant.count(),
      prisma.product.count(),
      prisma.user.count(),
      prisma.webhookLog.count({
        where: {
          processed: false,
          error: { not: null },
        },
      }),
    ]);

    const successResponse: ApiSuccess = {
      success: true,
      data: {
        totalMerchants,
        totalProducts,
        totalUsers,
        failedWebhooks,
      },
    };

    return NextResponse.json(successResponse, { status: 200 });
  } catch (error: any) {
    if (error.message?.includes('Access denied')) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Admin access required',
        statusCode: 403,
      };
      return NextResponse.json(errorResponse, { status: 403 });
    }

    console.error('Error fetching stats:', error);
    
    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to fetch stats',
      statusCode: 500,
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

