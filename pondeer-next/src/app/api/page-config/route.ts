import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import type { ApiSuccess, ApiError } from '@/types';

// GET /api/page-config?pageType=HOME&loadType=published|draft&id=xxx or ?storeId=xyz
// GET /api/page-config/drafts?pageType=HOME&storeId=xyz - for listing drafts
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const pageType = searchParams.get('pageType');
    const storeId = searchParams.get('storeId');
    const loadType = searchParams.get('loadType') || 'published'; // 'published' or 'draft'
    const configId = searchParams.get('id');

    if (!pageType && !storeId && !configId) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Either pageType, storeId, or id is required',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    let query = supabaseAdmin
      .from('page_configs')
      .select('*');

    if (configId) {
      // Load specific config by ID
      query = query.eq('id', configId);
      const { data: pageConfig, error } = await query.single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      // If no config exists, return default configuration
      if (!pageConfig) {
        const defaultConfig = {
          sections: [],
          settings: {
            backgroundColor: '#ffffff',
            maxWidth: 'container',
          },
        };

        const successResponse: ApiSuccess = {
          success: true,
          data: {
            pageConfig: {
              id: null,
              config: defaultConfig,
              isPublished: false,
              isDraft: true,
              draftName: 'New Draft',
            },
          },
        };
        return NextResponse.json(successResponse);
      }

      const successResponse: ApiSuccess = {
        success: true,
        data: { pageConfig },
      };

      return NextResponse.json(successResponse);
    }

        // Load by page type and store
        query = query.eq('page_type', storeId ? 'STORE_PAGE' : pageType);

        if (storeId) {
          query = query.eq('store_id', storeId);
        } else {
          query = query.is('store_id', null);
        }

        // Filter by published/draft - handle case where columns don't exist
        try {
          if (loadType === 'published') {
            query = query.eq('is_published', true);
          } else if (loadType === 'draft') {
            query = query.eq('is_draft', true);
          }
        } catch (error) {
          console.log('Draft columns not available, loading all configs for this type');
          // If columns don't exist, we'll get all records and filter in code
        }

        const { data: pageConfigs, error } = await query;

        if (error) {
          throw error;
        }

        let pageConfig = null;

        if (pageConfigs && pageConfigs.length > 0) {
          if (loadType === 'published') {
            // For published, look for records with "Published:" prefix in title, get the most recent
            const publishedConfigs = pageConfigs.filter(config => config.title?.startsWith('Published:'));

            // Sort by updated_at descending to get the most recent
            pageConfig = publishedConfigs
              .sort((a, b) => new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime())[0];

            // If no published record found, check if draft columns exist
            if (!pageConfig) {
              const hasDraftColumns = pageConfigs.some(config => 'is_published' in config);
              if (hasDraftColumns) {
                // Draft columns exist, so look for is_published = true, get most recent
                const publishedWithColumns = pageConfigs.filter(config => config.is_published === true);
                pageConfig = publishedWithColumns
                  .sort((a, b) => new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime())[0];
              }
              // If no draft columns, there are no published pages yet
            }
          } else if (loadType === 'draft') {
            // For drafts, get records that are not published
            const draftConfigs = pageConfigs.filter(config => {
              // If draft columns exist, use them
              if ('is_draft' in config) {
                return config.is_draft === true;
              }
              // Otherwise, use title prefix (not Published:)
              return !config.title?.startsWith('Published:');
            });

            // Get the most recent draft
            pageConfig = draftConfigs
              .sort((a, b) => new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime())[0];
          } else if (configId) {
            // Loading specific config by ID
            pageConfig = pageConfigs[0];
          }
        }

    // If no config exists, return default configuration
    if (!pageConfig) {
      const defaultConfig = {
        sections: [],
        settings: {
          backgroundColor: '#ffffff',
          maxWidth: 'container',
        },
      };

      const successResponse: ApiSuccess = {
        success: true,
        data: {
          pageConfig: {
            id: null,
            config: defaultConfig,
            isPublished: false,
            isDraft: loadType === 'draft',
            draftName: loadType === 'draft' ? 'New Draft' : undefined,
          },
        },
      };
      return NextResponse.json(successResponse);
    }

    const successResponse: ApiSuccess = {
      success: true,
      data: { pageConfig },
    };

    return NextResponse.json(successResponse);
  } catch (error) {
    console.error('Error fetching page config:', error);

    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to fetch page configuration',
      statusCode: 500,
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}
