import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { verifyWebhookHmac } from '@/lib/hmac';
import { indexProduct, deleteProduct } from '@/lib/search';
import type { ShopifyWebhookPayload, ProductCategory } from '@/types';

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const hmacHeader = request.headers.get('X-Shopify-Hmac-SHA256');
    
    if (!verifyWebhookHmac(rawBody, hmacHeader)) {
      console.error('Webhook HMAC verification failed');
      return NextResponse.json(
        { error: 'Invalid webhook signature' },
        { status: 401 }
      );
    }
    
    const topic = request.headers.get('X-Shopify-Topic');
    const shopDomain = request.headers.get('X-Shopify-Shop-Domain');
    
    if (!topic || !shopDomain) {
      console.error('Missing required webhook headers');
      return NextResponse.json(
        { error: 'Missing required headers' },
        { status: 400 }
      );
    }
    
    const payload: ShopifyWebhookPayload = JSON.parse(rawBody);
    
    console.log(`Received webhook: ${topic} from ${shopDomain}`);
    
    const merchant = await prisma.merchant.findUnique({
      where: { shopDomain },
      include: { stores: true },
    });
    
    if (!merchant) {
      console.error(`Merchant not found for shop: ${shopDomain}`);
      return NextResponse.json({ success: true, message: 'Merchant not found' });
    }
    
    const webhookLog = await prisma.webhookLog.create({
      data: {
        merchantId: merchant.id,
        topic: topic,
        payload: payload as any,
        processed: false,
      },
    });
    
    try {
      switch (topic) {
        case 'products/create':
          await handleProductCreate(payload, merchant, webhookLog.id);
          break;
        
        case 'products/update':
          await handleProductUpdate(payload, merchant, webhookLog.id);
          break;
        
        case 'products/delete':
          await handleProductDelete(payload, merchant, webhookLog.id);
          break;
        
        case 'app/uninstalled':
          await handleAppUninstalled(merchant, webhookLog.id);
          break;
        
        default:
          console.log(`Unhandled webhook topic: ${topic}`);
      }
      
      await prisma.webhookLog.update({
        where: { id: webhookLog.id },
        data: {
          processed: true,
          processedAt: new Date(),
        },
      });
      
      return NextResponse.json({ success: true });
    } catch (processingError: any) {
      console.error('Error processing webhook:', processingError);
      
      await prisma.webhookLog.update({
        where: { id: webhookLog.id },
        data: {
          processed: false,
          error: processingError.message,
        },
      });
      
      return NextResponse.json({
        success: false,
        error: 'Processing failed but webhook acknowledged',
      });
    }
  } catch (error: any) {
    console.error('Webhook handler error:', error);
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function handleProductCreate(
  payload: ShopifyWebhookPayload,
  merchant: any,
  webhookLogId: string
) {
  const store = merchant.stores[0];
  
  if (!store) {
    throw new Error('No store found for merchant');
  }
  
  const shopifyProduct = payload as any;
  
  const category = mapShopifyTypeToCategory(shopifyProduct.product_type);
  
  const primaryVariant = shopifyProduct.variants[0];
  const primaryImage = shopifyProduct.images?.[0];
  
  const product = await prisma.product.create({
    data: {
      storeId: store.id,
      shopifyProductId: shopifyProduct.id.toString(),
      shopifyVariantId: primaryVariant?.id.toString(),
      title: shopifyProduct.title,
      description: shopifyProduct.body_html || null,
      handle: shopifyProduct.handle,
      price: parseFloat(primaryVariant?.price || '0'),
      compareAtPrice: primaryVariant?.compare_at_price
        ? parseFloat(primaryVariant.compare_at_price)
        : null,
      imageUrl: primaryImage?.src || null,
      category: category,
      tags: shopifyProduct.tags ? shopifyProduct.tags.split(', ') : [],
      inventoryQty: primaryVariant?.inventory_quantity || 0,
      status: shopifyProduct.status === 'active' ? 'ACTIVE' : 'INACTIVE',
      purchaseCount: 0,
    },
  });
  
  try {
    await indexProduct(product, store.name, {
      latitude: store.latitude || 0,
      longitude: store.longitude || 0,
    });
  } catch (searchError) {
    console.error('Failed to index product in search:', searchError);
  }
  
  console.log(`Created product: ${product.title} (${product.id})`);
}

async function handleProductUpdate(
  payload: ShopifyWebhookPayload,
  merchant: any,
  webhookLogId: string
) {
  const store = merchant.stores[0];
  
  if (!store) {
    throw new Error('No store found for merchant');
  }
  
  const shopifyProduct = payload as any;
  
  const existingProduct = await prisma.product.findFirst({
    where: {
      shopifyProductId: shopifyProduct.id.toString(),
      storeId: store.id,
    },
  });
  
  if (!existingProduct) {
    return handleProductCreate(payload, merchant, webhookLogId);
  }
  
  const category = mapShopifyTypeToCategory(shopifyProduct.product_type);
  const primaryVariant = shopifyProduct.variants[0];
  const primaryImage = shopifyProduct.images?.[0];
  
  const updatedProduct = await prisma.product.update({
    where: { id: existingProduct.id },
    data: {
      title: shopifyProduct.title,
      description: shopifyProduct.body_html || null,
      handle: shopifyProduct.handle,
      price: parseFloat(primaryVariant?.price || '0'),
      compareAtPrice: primaryVariant?.compare_at_price
        ? parseFloat(primaryVariant.compare_at_price)
        : null,
      imageUrl: primaryImage?.src || null,
      category: category,
      tags: shopifyProduct.tags ? shopifyProduct.tags.split(', ') : [],
      inventoryQty: primaryVariant?.inventory_quantity || 0,
      status: shopifyProduct.status === 'active' ? 'ACTIVE' : 'INACTIVE',
    },
  });
  
  try {
    await indexProduct(updatedProduct, store.name, {
      latitude: store.latitude || 0,
      longitude: store.longitude || 0,
    });
  } catch (searchError) {
    console.error('Failed to update product in search:', searchError);
  }
  
  console.log(`Updated product: ${updatedProduct.title} (${updatedProduct.id})`);
}

async function handleProductDelete(
  payload: ShopifyWebhookPayload,
  merchant: any,
  webhookLogId: string
) {
  const store = merchant.stores[0];
  
  if (!store) {
    throw new Error('No store found for merchant');
  }
  
  const shopifyProduct = payload as any;
  
  const existingProduct = await prisma.product.findFirst({
    where: {
      shopifyProductId: shopifyProduct.id.toString(),
      storeId: store.id,
    },
  });
  
  if (existingProduct) {
    await prisma.product.delete({
      where: { id: existingProduct.id },
    });
    
    try {
      await deleteProduct(existingProduct.id);
    } catch (searchError) {
      console.error('Failed to delete product from search:', searchError);
    }
    
    console.log(`Deleted product: ${existingProduct.title} (${existingProduct.id})`);
  }
}

async function handleAppUninstalled(merchant: any, webhookLogId: string) {
  await prisma.merchant.update({
    where: { id: merchant.id },
    data: { status: 'INACTIVE' },
  });
  
  await prisma.store.updateMany({
    where: { merchantId: merchant.id },
    data: { status: 'INACTIVE' },
  });
  
  const stores = await prisma.store.findMany({
    where: { merchantId: merchant.id },
  });
  
  for (const store of stores) {
    await prisma.product.updateMany({
      where: { storeId: store.id },
      data: { status: 'ARCHIVED' },
    });
  }
  
  console.log(`App uninstalled for merchant: ${merchant.id}`);
}

function mapShopifyTypeToCategory(productType: string | null): ProductCategory {
  if (!productType) return 'OTHER';
  
  const type = productType.toLowerCase();
  
  if (type.includes('electronic') || type.includes('computer') || type.includes('phone')) return 'ELECTRONICS';
  if (type.includes('clothing') || type.includes('apparel') || type.includes('shirt') || type.includes('dress')) return 'APPAREL';
  if (type.includes('home') || type.includes('furniture') || type.includes('decor')) return 'HOME_GOODS';
  if (type.includes('book')) return 'BOOKS';
  if (type.includes('sport') || type.includes('outdoor') || type.includes('fitness')) return 'SPORTS_OUTDOORS';
  if (type.includes('toy') || type.includes('game')) return 'TOYS_GAMES';
  if (type.includes('beauty') || type.includes('health') || type.includes('cosmetic')) return 'BEAUTY_HEALTH';
  if (type.includes('auto') || type.includes('car')) return 'AUTOMOTIVE';
  if (type.includes('food') || type.includes('grocery')) return 'GROCERY';
  
  return 'OTHER';
}
