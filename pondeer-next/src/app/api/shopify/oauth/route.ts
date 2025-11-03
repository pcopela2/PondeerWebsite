import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { generateAuthUrl, isValidShopDomain } from '@/lib/shopify';
import { generateOAuthState } from '@/lib/hmac';
import { requireRole } from '@/lib/auth';
import type { ApiError } from '@/types';

export async function GET(request: Request) {
  try {
    let user;
    try {
      user = await requireRole(['STORE_OWNER', 'ADMIN']);
    } catch (error) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Only store owners can connect Shopify stores',
        statusCode: 403,
      };
      return NextResponse.json(errorResponse, { status: 403 });
    }
    
    const { searchParams } = new URL(request.url);
    const shop = searchParams.get('shop');
    
    if (!shop) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Shop parameter is required',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }
    
    if (!isValidShopDomain(shop)) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Invalid shop domain. Must be in format: yourstore.myshopify.com',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }
    
    const state = generateOAuthState();
    
    const cookieStore = await cookies();
    cookieStore.set('shopify_oauth_state', state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 10,
      path: '/',
    });
    
    cookieStore.set('shopify_oauth_user', user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 10,
      path: '/',
    });
    
    const authUrl = generateAuthUrl(shop, state);
    
    return NextResponse.redirect(authUrl);
  } catch (error) {
    console.error('OAuth initiation error:', error);
    
    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to initiate OAuth flow',
      statusCode: 500,
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
