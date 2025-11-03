import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import type { ApiSuccess, ApiError } from '@/types';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Not authenticated',
        statusCode: 401,
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }
    
    const successResponse: ApiSuccess = {
      success: true,
      data: { user },
    };
    
    return NextResponse.json(successResponse, { status: 200 });
  } catch (error) {
    console.error('Error getting current user:', error);
    
    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to get user information',
      statusCode: 500,
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
