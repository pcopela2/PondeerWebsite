import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import type { ApiSuccess, ApiError } from '@/types';

// GET /api/page-config/products?storeId=xyz&search=term&ids=id1,id2,id3
export async function GET(request: Request) {
  try {
    await requireAuth();
    
    const { searchParams } = new URL(request.url);
    const storeId = searchParams.get('storeId');
    const search = searchParams.get('search') || '';
    const idsParam = searchParams.get('ids'); // Comma-separated product IDs
    const limit = parseInt(searchParams.get('limit') || '50');

    const where: any = {
      status: 'ACTIVE',
    };

    // If IDs are provided, fetch only those products (for renderers)
    if (idsParam) {
      const productIds = idsParam.split(',').filter(id => id.trim());
      if (productIds.length > 0) {
        where.id = { in: productIds };
      }
    } else {
      // Otherwise, apply store and search filters
      if (storeId) {
        where.storeId = storeId;
      }

      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }
    }

    const products = await prisma.product.findMany({
      where,
      take: limit,
      orderBy: { title: 'asc' },
      include: {
        store: {
          select: {
            name: true,
          },
        },
      },
    });

    const successResponse: ApiSuccess = {
      success: true,
      data: {
        products: products.map(p => ({
          id: p.id,
          title: p.title,
          price: p.price,
          imageUrl: p.imageUrl,
          storeName: p.store.name,
          inventoryQty: p.inventoryQty,
        })),
      },
    };

    return NextResponse.json(successResponse);
  } catch (error: any) {
    console.error('Error fetching products:', error);

    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to fetch products',
      statusCode: 500,
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}
