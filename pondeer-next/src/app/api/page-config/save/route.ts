import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAuth, requireRole } from '@/lib/auth';
import { customAlphabet } from 'nanoid';
import type { ApiSuccess, ApiError, PageConfiguration } from '@/types';

// Generate CUID-like IDs
const nanoid = customAlphabet('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', 25);
const generateId = () => `c${nanoid()}`;

// POST /api/page-config/save
export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const { pageType, storeId, config, isPublished, title, slug, isDraft, draftName, existingDraftId } = body;

    // Validate inputs
    if (!pageType || !config) {
      const errorResponse: ApiError = {
        success: false,
        error: 'pageType and config are required',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // For new drafts, require a name (existing drafts already have names)
    if (isDraft && !draftName && !existingDraftId) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Draft name is required for new drafts',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // Authorization checks
    if (pageType === 'HOME') {
      // Only admins can edit homepage
      await requireRole('ADMIN');
    } else if (pageType === 'STORE_PAGE') {
      // Store owners can only edit their own store pages
      if (user.role !== 'ADMIN') {
        // Check if user owns this store via Supabase
        const { data: merchant, error: merchantError } = await supabaseAdmin
          .from('merchants')
          .select(`
            id,
            stores:stores(id)
          `)
          .eq('userId', user.id)
          .single();

        if (merchantError || !merchant) {
          const errorResponse: ApiError = {
            success: false,
            error: 'Merchant not found',
            statusCode: 404,
          };
          return NextResponse.json(errorResponse, { status: 404 });
        }

        const ownsStore = merchant.stores?.some((store: any) => store.id === storeId);
        if (!ownsStore) {
          const errorResponse: ApiError = {
            success: false,
            error: 'Not authorized to edit this store page',
            statusCode: 403,
          };
          return NextResponse.json(errorResponse, { status: 403 });
        }
      }
    }

    let pageConfig;

    // Handle updating existing draft
    if (existingDraftId && !isPublished) {
      const updateData: any = {
        config: config as any,
      };

      // Add draft fields if they exist
      try {
        updateData.is_published = false;
        updateData.is_draft = true;
        if (draftName) updateData.draft_name = draftName;
        if (title) updateData.title = title;
      } catch (error) {
        // Columns don't exist
      }

      const { data, error } = await supabaseAdmin
        .from('page_configs')
        .update(updateData)
        .eq('id', existingDraftId)
        .select()
        .single();

      if (error) throw error;
      pageConfig = data;
    } else if (isPublished) {
      // For published versions: mark existing published as drafts and create new published
      // Since draft columns may not exist, we'll use title prefixes to distinguish

      // First, "unpublish" any existing published records by changing their titles
      try {
        await supabaseAdmin
          .from('page_configs')
          .update({ title: supabaseAdmin.raw("CONCAT('Draft: ', title)") })
          .eq('page_type', pageType)
          .eq('store_id', storeId || null)
          .like('title', 'Published:%');
      } catch (error) {
        console.log('Could not update existing published records');
      }

      // Create new published record
      const insertData: any = {
        id: generateId(),
        page_type: pageType as 'HOME' | 'STORE_PAGE',
        store_id: storeId || null,
        config: config as any,
        title: `Published: ${title || 'Homepage'}`,
      };

      // Add draft fields if they exist
      try {
        insertData.is_published = true;
        insertData.is_draft = false;
        insertData.draft_name = draftName || 'Published Version';
      } catch (error) {
        // Columns don't exist, that's fine
      }

      const { data, error } = await supabaseAdmin
        .from('page_configs')
        .insert(insertData)
        .select()
        .single();

      if (error) throw error;
      pageConfig = data;
    } else {
      // For drafts: create a new draft record
      const insertData: any = {
        id: generateId(),
        page_type: pageType as 'HOME' | 'STORE_PAGE',
        store_id: storeId || null,
        config: config as any,
        title: `Draft: ${draftName || 'Unnamed Draft'}`,
      };

      // Add draft fields if they exist
      try {
        insertData.is_published = false;
        insertData.is_draft = true;
        insertData.draft_name = draftName;
      } catch (error) {
        // Columns don't exist, that's fine
      }

      const { data, error } = await supabaseAdmin
        .from('page_configs')
        .insert(insertData)
        .select()
        .single();

      if (error) throw error;
      pageConfig = data;
    }

    const successResponse: ApiSuccess = {
      success: true,
      data: { pageConfig },
      message: 'Page configuration saved successfully',
    };

    return NextResponse.json(successResponse);
  } catch (error: any) {
    console.error('Error saving page config:', error);

    if (error.message === 'Authentication required' || error.message?.includes('Not authorized')) {
      const errorResponse: ApiError = {
        success: false,
        error: error.message,
        statusCode: error.message === 'Authentication required' ? 401 : 403,
      };
      return NextResponse.json(errorResponse, { status: errorResponse.statusCode });
    }

    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to save page configuration',
      statusCode: 500,
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}
