import { NextResponse } from 'next/server';
import { clearAuthCookie, getAuthToken } from '@/lib/auth';
import prisma from '@/lib/db';
import type { ApiSuccess, ApiError } from '@/types';

export async function POST(request: Request) {
  try {
    const token = await getAuthToken();
    
    if (token) {
      try {
        await prisma.session.deleteMany({
          where: { token: token },
        });
      } catch (dbError) {
        console.error('Error deleting session from database:', dbError);
      }
    }
    
    await clearAuthCookie();
    
    const successResponse: ApiSuccess = {
      success: true,
      data: null,
      message: 'Logged out successfully',
    };
    
    return NextResponse.json(successResponse, { status: 200 });
  } catch (error) {
    console.error('Logout error:', error);
    
    await clearAuthCookie();
    
    const errorResponse: ApiError = {
      success: false,
      error: 'Logout failed',
      statusCode: 500,
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
