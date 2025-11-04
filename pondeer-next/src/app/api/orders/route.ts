import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import type { ApiSuccess, ApiError } from '@/types';

export async function GET(request: Request) {
  try {
    const user = await requireAuth();

    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      include: {
        items: {
          include: {
            product: {
              select: {
                title: true,
                imageUrl: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const successResponse: ApiSuccess = {
      success: true,
      data: { orders },
    };

    return NextResponse.json(successResponse, { status: 200 });
  } catch (error: any) {
    if (error.message === 'Authentication required') {
      const errorResponse: ApiError = {
        success: false,
        error: 'Authentication required',
        statusCode: 401,
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }

    console.error('Error fetching orders:', error);
    
    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to fetch orders',
      statusCode: 500,
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

