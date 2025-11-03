import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireRole } from '@/lib/auth';
import type { ApiSuccess, ApiError } from '@/types';

export async function GET(request: Request) {
  try {
    await requireRole(['ADMIN']);

    const merchants = await prisma.merchant.findMany({
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        stores: {
          select: {
            name: true,
            status: true,
          },
        },
        _count: {
          select: {
            stores: true,
          },
        },
      },
      orderBy: {
        onboardedAt: 'desc',
      },
    });

    const successResponse: ApiSuccess = {
      success: true,
      data: { merchants },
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

    console.error('Error fetching merchants:', error);
    
    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to fetch merchants',
      statusCode: 500,
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

