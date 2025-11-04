import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAuth } from '@/lib/auth';
import type { ApiSuccess, ApiError } from '@/types';

// PATCH /api/page-config/drafts/[id] - rename draft
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const { draftName } = body;

    if (!draftName || !draftName.trim()) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Draft name is required',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // Update the draft name
    const { data, error } = await supabaseAdmin
      .from('page_configs')
      .update({ draft_name: draftName.trim() })
      .eq('id', params.id)
      .eq('is_draft', true)
      .select()
      .single();

    if (error) {
      throw error;
    }

    if (!data) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Draft not found',
        statusCode: 404,
      };
      return NextResponse.json(errorResponse, { status: 404 });
    }

    const successResponse: ApiSuccess = {
      success: true,
      data: { draft: data },
      message: 'Draft renamed successfully',
    };

    return NextResponse.json(successResponse);
  } catch (error: any) {
    console.error('Error renaming draft:', error);

    if (error.message === 'Authentication required') {
      const errorResponse: ApiError = {
        success: false,
        error: 'Authentication required',
        statusCode: 401,
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }

    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to rename draft',
      statusCode: 500,
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}

// DELETE /api/page-config/drafts/[id] - delete draft
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();

    // Check if this draft belongs to the user (for store pages)
    // For now, allow admins to delete any draft

    // Delete the draft
    const { error } = await supabaseAdmin
      .from('page_configs')
      .delete()
      .eq('id', params.id)
      .eq('is_draft', true);

    if (error) {
      throw error;
    }

    const successResponse: ApiSuccess = {
      success: true,
      message: 'Draft deleted successfully',
    };

    return NextResponse.json(successResponse);
  } catch (error: any) {
    console.error('Error deleting draft:', error);

    if (error.message === 'Authentication required') {
      const errorResponse: ApiError = {
        success: false,
        error: 'Authentication required',
        statusCode: 401,
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }

    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to delete draft',
      statusCode: 500,
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}
