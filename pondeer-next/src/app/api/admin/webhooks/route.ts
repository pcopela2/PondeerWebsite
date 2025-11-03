import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireRole } from '@/lib/auth';
import type { ApiSuccess, ApiError } from '@/types';

export async function GET(request: Request) {
  try {
    await requireRole(['ADMIN']);

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');

    const webhooks = await prisma.webhookLog.findMany({
      include: {
        merchant: {
          select: {
            shopDomain: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });

    const successResponse: ApiSuccess = {
      success: true,
      data: { webhooks },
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

    console.error('Error fetching webhooks:', error);
    
    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to fetch webhooks',
      statusCode: 500,
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

