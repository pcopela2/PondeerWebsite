import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { verifyToken } from '@/lib/auth';
import { cookies } from 'next/headers';
import type { ApiSuccess, ApiError } from '@/types';

export async function GET(request: Request) {
  try {
    // Get the auth token from cookies
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Not authenticated',
        statusCode: 401,
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }

    // Verify the token
    const payload = verifyToken(token);
    if (!payload) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Invalid token',
        statusCode: 401,
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }

    // Get user data from Supabase
    const { data: user, error: userError } = await supabaseAdmin
      .from('User')
      .select('id, email, firstName, lastName, role, createdAt')
      .eq('id', payload.userId)
      .single();

    if (userError || !user) {
      const errorResponse: ApiError = {
        success: false,
        error: 'User not found',
        statusCode: 404,
      };
      return NextResponse.json(errorResponse, { status: 404 });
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
