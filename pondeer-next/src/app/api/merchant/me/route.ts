import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireRole } from '@/lib/auth';
import type { ApiSuccess, ApiError } from '@/types';

export async function GET(request: Request) {
  try {
    const user = await requireRole(['STORE_OWNER', 'ADMIN']);

    const merchant = await prisma.merchant.findFirst({
      where: { userId: user.id },
      include: {
        stores: {
          select: {
            id: true,
            name: true,
            description: true,
            status: true,
          },
        },
      },
    });

    if (!merchant) {
      const successResponse: ApiSuccess = {
        success: true,
        data: { merchant: null, products: [] },
      };
      return NextResponse.json(successResponse, { status: 200 });
    }

    const products = await prisma.product.findMany({
      where: {
        storeId: { in: merchant.stores.map(s => s.id) },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const { accessToken, ...merchantData } = merchant;

    const successResponse: ApiSuccess = {
      success: true,
      data: {
        merchant: {
          ...merchantData,
          store: merchant.stores[0],
        },
        products,
      },
    };

    return NextResponse.json(successResponse, { status: 200 });
  } catch (error: any) {
    if (error.message?.includes('Access denied')) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Store owner access required',
        statusCode: 403,
      };
      return NextResponse.json(errorResponse, { status: 403 });
    }

    console.error('Error fetching merchant data:', error);
    
    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to fetch merchant data',
      statusCode: 500,
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

