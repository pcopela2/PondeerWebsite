import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import type { ApiSuccess, ApiError } from '@/types';

// GET /api/page-config/drafts?pageType=HOME&storeId=xyz
// PATCH /api/page-config/drafts/[id] - rename draft
// DELETE /api/page-config/drafts/[id] - delete draft

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const pageType = searchParams.get('pageType');
    const storeId = searchParams.get('storeId');

    if (!pageType) {
      const errorResponse: ApiError = {
        success: false,
        error: 'pageType is required',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // Query all drafts for this page type and store
    let query = supabaseAdmin
      .from('page_configs')
      .select('id, draft_name, title, created_at, updated_at')
      .eq('page_type', pageType)
      .order('updated_at', { ascending: false });

    if (storeId) {
      query = query.eq('store_id', storeId);
    } else {
      query = query.is('store_id', null);
    }

    // Filter for drafts - either by is_draft column or by title prefix
    try {
      query = query.eq('is_draft', true);
    } catch (error) {
      // If is_draft column doesn't exist, filter by title
      query = query.not('title', 'like', 'Published:%');
    }

    const { data: drafts, error } = await query;

    if (error) throw error;

    // Process drafts to ensure consistent format
    const processedDrafts = (drafts || []).map(draft => ({
      ...draft,
      draft_name: draft.draft_name || draft.title?.replace('Draft: ', '') || 'Unnamed Draft'
    }));

    const successResponse: ApiSuccess = {
      success: true,
      data: { drafts: processedDrafts },
    };

    return NextResponse.json(successResponse);
  } catch (error) {
    console.error('Error fetching drafts:', error);

    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to fetch drafts',
      statusCode: 500,
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}
