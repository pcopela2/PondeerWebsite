import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAuth } from '@/lib/auth';
import type { ApiSuccess, ApiError } from '@/types';

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();

    const { firstName, lastName } = body;

    // Update user profile using Supabase
    const { data: updatedUser, error: updateError } = await supabaseAdmin
      .from('User')
      .update({
        firstName: firstName || null,
        lastName: lastName || null,
      })
      .eq('id', user.id)
      .select('id, email, role, firstName, lastName, createdAt')
      .single();

    if (updateError) {
      console.error('Error updating profile:', updateError);
      const errorResponse: ApiError = {
        success: false,
        error: 'Failed to update profile',
        statusCode: 500,
      };
      return NextResponse.json(errorResponse, { status: 500 });
    }

    const successResponse: ApiSuccess = {
      success: true,
      data: { user: updatedUser },
      message: 'Profile updated successfully',
    };

    return NextResponse.json(successResponse);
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

