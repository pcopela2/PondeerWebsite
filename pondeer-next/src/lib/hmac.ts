import crypto from 'crypto';
import { shopifyConfig } from './shopify';

export function verifyOAuthHmac(
  queryParams: Record<string, string | string[]>
): boolean {
  try {
    const hmacFromQuery = queryParams.hmac;
    
    if (!hmacFromQuery || Array.isArray(hmacFromQuery)) {
      return false;
    }
    
    const paramsWithoutHmac = { ...queryParams };
    delete paramsWithoutHmac.hmac;
    
    const sortedParams = Object.keys(paramsWithoutHmac)
      .sort()
      .map((key) => {
        const value = paramsWithoutHmac[key];
        const valueStr = Array.isArray(value) ? value[0] : value;
        return `${key}=${valueStr}`;
      })
      .join('&');
    
    const calculatedHmac = crypto
      .createHmac('sha256', shopifyConfig.apiSecret)
      .update(sortedParams)
      .digest('hex');
    
    return crypto.timingSafeEqual(
      Buffer.from(calculatedHmac),
      Buffer.from(hmacFromQuery)
    );
  } catch (error) {
    console.error('Error verifying OAuth HMAC:', error);
    return false;
  }
}

export function verifyWebhookHmac(
  body: string | Buffer,
  hmacHeader: string | null
): boolean {
  try {
    if (!hmacHeader) {
      return false;
    }
    
    const webhookSecret = process.env.SHOPIFY_WEBHOOK_SECRET || shopifyConfig.apiSecret;
    
    const calculatedHmac = crypto
      .createHmac('sha256', webhookSecret)
      .update(body, 'utf8')
      .digest('base64');
    
    return crypto.timingSafeEqual(
      Buffer.from(calculatedHmac),
      Buffer.from(hmacHeader)
    );
  } catch (error) {
    console.error('Error verifying webhook HMAC:', error);
    return false;
  }
}

export function verifyShopDomain(shop: string): boolean {
  const shopPattern = /^[a-zA-Z0-9][a-zA-Z0-9\-]*\.myshopify\.com$/;
  return shopPattern.test(shop);
}

export function generateOAuthState(): string {
  return crypto.randomBytes(32).toString('hex');
}
