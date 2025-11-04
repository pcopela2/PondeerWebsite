import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import type { ApiSuccess, ApiError } from '@/types';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        store: {
          select: {
            id: true,
            name: true,
            description: true,
            imageUrl: true,
            city: true,
            stateOrProvince: true,
          },
        },
      },
    });

    if (!product) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Product not found',
        statusCode: 404,
      };
      return NextResponse.json(errorResponse, { status: 404 });
    }

    const relatedProducts = await prisma.product.findMany({
      where: {
        storeId: product.storeId,
        id: { not: product.id },
        status: 'ACTIVE',
      },
      take: 8,
      orderBy: {
        purchaseCount: 'desc',
      },
    });

    const successResponse: ApiSuccess = {
      success: true,
      data: {
        product: {
          ...product,
          storeName: product.store.name,
        },
        relatedProducts: relatedProducts.map(p => ({
          ...p,
          storeName: product.store.name,
        })),
        store: product.store,
      },
    };

    return NextResponse.json(successResponse, { status: 200 });
  } catch (error) {
    console.error('Error fetching product:', error);
    
    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to fetch product',
      statusCode: 500,
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

