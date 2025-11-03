import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import type { ApiSuccess, ApiError } from '@/types';

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();

    const { firstName, lastName } = body;

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        firstName: firstName || null,
        lastName: lastName || null,
      },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        createdAt: true,
      },
    });

    const successResponse: ApiSuccess = {
      success: true,
      data: { user: updatedUser },
      message: 'Profile updated successfully',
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

    console.error('Error updating profile:', error);
    
    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to update profile',
      statusCode: 500,
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

