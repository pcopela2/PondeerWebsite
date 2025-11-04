import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/db';
import { exchangeCodeForToken, getShopInfo, registerWebhook } from '@/lib/shopify';
import { verifyOAuthHmac } from '@/lib/hmac';
import { encryptToken } from '@/lib/encryption';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    
    const code = searchParams.get('code');
    const shop = searchParams.get('shop');
    const state = searchParams.get('state');
    const hmac = searchParams.get('hmac');
    
    if (!code || !shop || !state || !hmac) {
      return redirectWithError('Missing required parameters from Shopify callback');
    }
    
    const cookieStore = await cookies();
    const storedState = cookieStore.get('shopify_oauth_state')?.value;
    const storedUserId = cookieStore.get('shopify_oauth_user')?.value;
    
    if (!storedState || state !== storedState) {
      console.error('State mismatch:', { state, storedState });
      return redirectWithError('Invalid state parameter');
    }
    
    if (!storedUserId) {
      return redirectWithError('User session expired');
    }
    
    cookieStore.delete('shopify_oauth_state');
    cookieStore.delete('shopify_oauth_user');
    
    const params: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      params[key] = value;
    });
    
    if (!verifyOAuthHmac(params)) {
      console.error('HMAC verification failed');
      return redirectWithError('Invalid request signature');
    }
    
    let accessToken: string;
    let scopes: string;
    
    try {
      const tokenResponse = await exchangeCodeForToken(shop, code);
      accessToken = tokenResponse.access_token;
      scopes = tokenResponse.scope;
    } catch (error) {
      console.error('Error exchanging code for token:', error);
      return redirectWithError('Failed to obtain access token from Shopify');
    }
    
    let shopInfo;
    try {
      shopInfo = await getShopInfo(shop, accessToken);
    } catch (error) {
      console.error('Error fetching shop info:', error);
      return redirectWithError('Failed to fetch store information');
    }
    
    try {
      const encryptedToken = encryptToken(accessToken);
      
      const merchant = await prisma.merchant.upsert({
        where: { shopDomain: shop },
        update: {
          accessToken: encryptedToken,
          scopes: scopes,
          status: 'ACTIVE',
          lastSyncAt: null,
        },
        create: {
          userId: storedUserId,
          shopDomain: shop,
          accessToken: encryptedToken,
          scopes: scopes,
          status: 'ACTIVE',
        },
      });
      
      await prisma.store.upsert({
        where: { id: `store-${shop}` },
        update: {
          name: shopInfo.name,
          addressLine1: shopInfo.address1 || null,
          city: shopInfo.city || null,
          stateOrProvince: shopInfo.province || null,
          postalCode: shopInfo.zip || null,
          country: shopInfo.country || null,
          latitude: shopInfo.latitude || null,
          longitude: shopInfo.longitude || null,
          status: 'ACTIVE',
        },
        create: {
          id: `store-${shop}`,
          merchantId: merchant.id,
          name: shopInfo.name,
          addressLine1: shopInfo.address1 || null,
          city: shopInfo.city || null,
          stateOrProvince: shopInfo.province || null,
          postalCode: shopInfo.zip || null,
          country: shopInfo.country || null,
          latitude: shopInfo.latitude || null,
          longitude: shopInfo.longitude || null,
          status: 'ACTIVE',
          categories: [],
        },
      });
      
      const webhookTopics = [
        'products/create',
        'products/update',
        'products/delete',
        'app/uninstalled',
      ];
      
      const webhookUrl = `${process.env.SHOPIFY_APP_URL}/api/shopify/webhooks`;
      
      for (const topic of webhookTopics) {
        try {
          await registerWebhook(shop, accessToken, topic, webhookUrl);
          console.log(`Registered webhook: ${topic}`);
        } catch (error) {
          console.error(`Failed to register webhook ${topic}:`, error);
        }
      }
      
      console.log(`TODO: Trigger product backfill for merchant ${merchant.id}`);
      
    } catch (error) {
      console.error('Error saving merchant to database:', error);
      return redirectWithError('Failed to save store configuration');
    }
    
    const successUrl = `${process.env.NEXT_PUBLIC_APP_URL}/my-store?onboarded=true`;
    return NextResponse.redirect(successUrl);
  } catch (error) {
    console.error('OAuth callback error:', error);
    return redirectWithError('An unexpected error occurred');
  }
}

function redirectWithError(message: string): NextResponse {
  const errorUrl = `${process.env.NEXT_PUBLIC_APP_URL}/my-store?error=${encodeURIComponent(message)}`;
  return NextResponse.redirect(errorUrl);
}
