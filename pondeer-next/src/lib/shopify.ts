import type {
  ShopifyOAuthParams,
  ShopifyAccessTokenResponse,
  ShopifyShopInfo,
  ShopifyProduct,
} from '@/types';

const SHOPIFY_API_KEY = process.env.SHOPIFY_API_KEY!;
const SHOPIFY_API_SECRET = process.env.SHOPIFY_API_SECRET!;
const SHOPIFY_API_VERSION = process.env.SHOPIFY_API_VERSION || '2025-07';
const SHOPIFY_SCOPES = process.env.SHOPIFY_SCOPES || 'read_products,read_product_listings';
const SHOPIFY_APP_URL = process.env.SHOPIFY_APP_URL || 'http://localhost:3000';

if (!SHOPIFY_API_KEY || !SHOPIFY_API_SECRET) {
  console.warn('Warning: SHOPIFY_API_KEY and SHOPIFY_API_SECRET are not set');
}

export function buildAdminApiUrl(shopDomain: string, path: string): string {
  const cleanDomain = shopDomain.replace(/^https?:\/\//, '');
  let apiPath = path;
  if (!path.startsWith('/admin/api')) {
    apiPath = `/admin/api/${SHOPIFY_API_VERSION}${path.startsWith('/') ? path : `/${path}`}`;
  }
  return `https://${cleanDomain}${apiPath}`;
}

export function buildGraphQLUrl(shopDomain: string): string {
  const cleanDomain = shopDomain.replace(/^https?:\/\//, '');
  return `https://${cleanDomain}/admin/api/${SHOPIFY_API_VERSION}/graphql.json`;
}

export function generateAuthUrl(shop: string, state: string): string {
  const cleanShop = shop.replace(/^https?:\/\//, '');
  
  const params = new URLSearchParams({
    client_id: SHOPIFY_API_KEY,
    scope: SHOPIFY_SCOPES,
    redirect_uri: `${SHOPIFY_APP_URL}/api/shopify/callback`,
    state: state,
  });
  
  return `https://${cleanShop}/admin/oauth/authorize?${params.toString()}`;
}

export async function exchangeCodeForToken(
  shop: string,
  code: string
): Promise<ShopifyAccessTokenResponse> {
  const cleanShop = shop.replace(/^https?:\/\//, '');
  const url = `https://${cleanShop}/admin/oauth/access_token`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      client_id: SHOPIFY_API_KEY,
      client_secret: SHOPIFY_API_SECRET,
      code: code,
    }),
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to exchange code for token: ${error}`);
  }
  
  const data = await response.json();
  return data;
}

export async function shopifyAdminApiCall<T = any>(
  shopDomain: string,
  accessToken: string,
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = buildAdminApiUrl(shopDomain, endpoint);
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': accessToken,
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Shopify API call failed: ${response.status} ${error}`);
  }
  
  const data = await response.json();
  return data;
}

export async function shopifyGraphQLCall<T = any>(
  shopDomain: string,
  accessToken: string,
  query: string,
  variables?: Record<string, any>
): Promise<T> {
  const url = buildGraphQLUrl(shopDomain);
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': accessToken,
    },
    body: JSON.stringify({
      query,
      variables,
    }),
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Shopify GraphQL call failed: ${response.status} ${error}`);
  }
  
  const data = await response.json();
  
  if (data.errors) {
    throw new Error(`GraphQL errors: ${JSON.stringify(data.errors)}`);
  }
  
  return data.data;
}

export async function getShopInfo(
  shopDomain: string,
  accessToken: string
): Promise<ShopifyShopInfo> {
  const response = await shopifyAdminApiCall<{ shop: ShopifyShopInfo }>(
    shopDomain,
    accessToken,
    '/shop.json'
  );
  
  return response.shop;
}

export async function getAllProducts(
  shopDomain: string,
  accessToken: string,
  limit: number = 250
): Promise<ShopifyProduct[]> {
  const allProducts: ShopifyProduct[] = [];
  let pageInfo: string | null = null;
  
  const query = `
    query GetProducts($first: Int!, $after: String) {
      products(first: $first, after: $after) {
        edges {
          node {
            id
            title
            descriptionHtml
            handle
            productType
            tags
            status
            createdAt
            updatedAt
            variants(first: 100) {
              edges {
                node {
                  id
                  title
                  price
                  compareAtPrice
                  inventoryQuantity
                  sku
                  weight
                }
              }
            }
            images(first: 10) {
              edges {
                node {
                  id
                  url
                  altText
                }
              }
            }
          }
          cursor
        }
        pageInfo {
          hasNextPage
          endCursor
        }
      }
    }
  `;
  
  try {
    let hasNextPage = true;
    
    while (hasNextPage) {
      const data = await shopifyGraphQLCall<{
        products: {
          edges: Array<{ node: any; cursor: string }>;
          pageInfo: { hasNextPage: boolean; endCursor: string };
        };
      }>(shopDomain, accessToken, query, {
        first: limit,
        after: pageInfo,
      });
      
      const products = data.products.edges.map((edge) => ({
        id: parseInt(edge.node.id.replace('gid://shopify/Product/', '')),
        title: edge.node.title,
        body_html: edge.node.descriptionHtml,
        handle: edge.node.handle,
        product_type: edge.node.productType,
        tags: edge.node.tags.join(', '),
        status: edge.node.status,
        created_at: edge.node.createdAt,
        updated_at: edge.node.updatedAt,
        variants: edge.node.variants.edges.map((v: any) => ({
          id: parseInt(v.node.id.replace('gid://shopify/ProductVariant/', '')),
          product_id: parseInt(edge.node.id.replace('gid://shopify/Product/', '')),
          title: v.node.title,
          price: v.node.price,
          compare_at_price: v.node.compareAtPrice,
          inventory_quantity: v.node.inventoryQuantity,
          sku: v.node.sku,
          weight: v.node.weight,
        })),
        images: edge.node.images.edges.map((img: any) => ({
          id: parseInt(img.node.id.replace('gid://shopify/ProductImage/', '')),
          product_id: parseInt(edge.node.id.replace('gid://shopify/Product/', '')),
          src: img.node.url,
          alt: img.node.altText,
        })),
      }));
      
      allProducts.push(...products);
      
      hasNextPage = data.products.pageInfo.hasNextPage;
      pageInfo = data.products.pageInfo.endCursor;
      
      if (hasNextPage) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }
    
    return allProducts;
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
}

export async function registerWebhook(
  shopDomain: string,
  accessToken: string,
  topic: string,
  address: string
): Promise<any> {
  const response = await shopifyAdminApiCall(
    shopDomain,
    accessToken,
    '/webhooks.json',
    {
      method: 'POST',
      body: JSON.stringify({
        webhook: {
          topic: topic,
          address: address,
          format: 'json',
        },
      }),
    }
  );
  
  return response;
}

export function isValidShopDomain(shop: string): boolean {
  const shopPattern = /^[a-zA-Z0-9][a-zA-Z0-9\-]*\.myshopify\.com$/;
  return shopPattern.test(shop);
}

export const shopifyConfig = {
  apiKey: SHOPIFY_API_KEY,
  apiSecret: SHOPIFY_API_SECRET,
  apiVersion: SHOPIFY_API_VERSION,
  scopes: SHOPIFY_SCOPES,
  appUrl: SHOPIFY_APP_URL,
};
