// =============================================================================
// PRODUCT BACKFILL SCRIPT
// =============================================================================
// This script fetches all products from a Shopify store and syncs them to our database

/**
 * What is backfill?
 * 
 * When a merchant first connects their store, we need to import all their
 * existing products. This is called "backfilling" - filling in historical data.
 * 
 * We also run this periodically to catch any products that might have been
 * missed by webhooks (network issues, downtime, etc.)
 * 
 * Usage:
 * npx tsx scripts/backfillProducts.ts <merchant-id>
 * 
 * Example:
 * npx tsx scripts/backfillProducts.ts cm1abc123xyz
 */

import prisma from '../src/lib/db';
import { decryptToken } from '../src/lib/encryption';
import { getAllProducts } from '../src/lib/shopify';
import { bulkIndexProducts } from '../src/lib/search';
import type { Product } from '@prisma/client';

// Map Shopify product type to our category enum
function mapShopifyTypeToCategory(productType: string | null): string {
  if (!productType) return 'OTHER';
  
  const type = productType.toLowerCase();
  
  if (type.includes('electronic') || type.includes('computer') || type.includes('phone')) {
    return 'ELECTRONICS';
  }
  if (type.includes('clothing') || type.includes('apparel') || type.includes('shirt') || type.includes('dress')) {
    return 'APPAREL';
  }
  if (type.includes('home') || type.includes('furniture') || type.includes('decor')) {
    return 'HOME_GOODS';
  }
  if (type.includes('book')) {
    return 'BOOKS';
  }
  if (type.includes('sport') || type.includes('outdoor') || type.includes('fitness')) {
    return 'SPORTS_OUTDOORS';
  }
  if (type.includes('toy') || type.includes('game')) {
    return 'TOYS_GAMES';
  }
  if (type.includes('beauty') || type.includes('health') || type.includes('cosmetic')) {
    return 'BEAUTY_HEALTH';
  }
  if (type.includes('auto') || type.includes('car')) {
    return 'AUTOMOTIVE';
  }
  if (type.includes('food') || type.includes('grocery')) {
    return 'GROCERY';
  }
  
  return 'OTHER';
}

async function backfillProducts(merchantId: string) {
  console.log(`🚀 Starting product backfill for merchant: ${merchantId}`);
  console.log('This may take several minutes depending on product count...\n');
  
  try {
    // ---------------------------------------------------------------------
    // FETCH MERCHANT AND STORE INFO
    // ---------------------------------------------------------------------
    
    const merchant = await prisma.merchant.findUnique({
      where: { id: merchantId },
      include: { stores: true },
    });
    
    if (!merchant) {
      console.error(`❌ Error: Merchant not found with ID: ${merchantId}`);
      process.exit(1);
    }
    
    const store = merchant.stores[0];
    if (!store) {
      console.error(`❌ Error: No store found for merchant: ${merchantId}`);
      process.exit(1);
    }
    
    console.log(`📋 Merchant: ${merchant.shopDomain}`);
    console.log(`🏪 Store: ${store.name}\n`);
    
    // ---------------------------------------------------------------------
    // DECRYPT ACCESS TOKEN
    // ---------------------------------------------------------------------
    
    const accessToken = decryptToken(merchant.accessToken);
    
    // ---------------------------------------------------------------------
    // FETCH ALL PRODUCTS FROM SHOPIFY
    // ---------------------------------------------------------------------
    
    console.log('📥 Fetching products from Shopify...');
    const shopifyProducts = await getAllProducts(merchant.shopDomain, accessToken);
    console.log(`✅ Fetched ${shopifyProducts.length} products from Shopify\n`);
    
    if (shopifyProducts.length === 0) {
      console.log('ℹ️  No products found in store. Nothing to sync.');
      process.exit(0);
    }
    
    // ---------------------------------------------------------------------
    // UPSERT PRODUCTS TO DATABASE
    // ---------------------------------------------------------------------
    
    console.log('💾 Syncing products to database...');
    
    const syncedProducts: Product[] = [];
    let createdCount = 0;
    let updatedCount = 0;
    let errorCount = 0;
    
    for (const shopifyProduct of shopifyProducts) {
      try {
        // Get primary variant and image
        const primaryVariant = shopifyProduct.variants[0];
        const primaryImage = shopifyProduct.images?.[0];
        
        if (!primaryVariant) {
          console.warn(`⚠️  Skipping product ${shopifyProduct.id} - no variants`);
          errorCount++;
          continue;
        }
        
        // Map category
        const category = mapShopifyTypeToCategory(shopifyProduct.product_type);
        
        // Check if product already exists
        const existingProduct = await prisma.product.findFirst({
          where: {
            shopifyProductId: shopifyProduct.id.toString(),
            storeId: store.id,
          },
        });
        
        // Prepare product data
        const productData = {
          storeId: store.id,
          shopifyProductId: shopifyProduct.id.toString(),
          shopifyVariantId: primaryVariant.id.toString(),
          title: shopifyProduct.title,
          description: shopifyProduct.body_html || null,
          handle: shopifyProduct.handle,
          price: parseFloat(primaryVariant.price),
          compareAtPrice: primaryVariant.compare_at_price
            ? parseFloat(primaryVariant.compare_at_price)
            : null,
          imageUrl: primaryImage?.src || null,
          category: category as any,
          tags: shopifyProduct.tags ? shopifyProduct.tags.split(', ') : [],
          inventoryQty: primaryVariant.inventory_quantity || 0,
          status: shopifyProduct.status === 'active' ? 'ACTIVE' : 'INACTIVE' as any,
          purchaseCount: existingProduct?.purchaseCount || 0, // Preserve existing count
        };
        
        // Upsert product
        let product: Product;
        if (existingProduct) {
          product = await prisma.product.update({
            where: { id: existingProduct.id },
            data: productData,
          });
          updatedCount++;
        } else {
          product = await prisma.product.create({
            data: productData,
          });
          createdCount++;
        }
        
        syncedProducts.push(product);
        
        // Show progress every 50 products
        if ((createdCount + updatedCount) % 50 === 0) {
          console.log(`   ... processed ${createdCount + updatedCount} products`);
        }
      } catch (error: any) {
        console.error(`❌ Error syncing product ${shopifyProduct.id}:`, error.message);
        errorCount++;
      }
    }
    
    console.log(`\n✅ Database sync complete:`);
    console.log(`   📦 Created: ${createdCount} products`);
    console.log(`   ♻️  Updated: ${updatedCount} products`);
    if (errorCount > 0) {
      console.log(`   ❌ Errors: ${errorCount} products`);
    }
    
    // ---------------------------------------------------------------------
    // INDEX PRODUCTS IN SEARCH ENGINE
    // ---------------------------------------------------------------------
    
    console.log('\n🔍 Indexing products in search engine...');
    
    try {
      const productsForSearch = syncedProducts.map((product) => ({
        product,
        storeName: store.name,
        storeLatLng: store.latitude && store.longitude
          ? { latitude: store.latitude, longitude: store.longitude }
          : undefined,
      }));
      
      await bulkIndexProducts(productsForSearch);
      console.log(`✅ Indexed ${syncedProducts.length} products in search engine`);
    } catch (searchError: any) {
      console.warn(`⚠️  Search indexing failed: ${searchError.message}`);
      console.warn('   Products are in database but not searchable.');
      console.warn('   You can rebuild the search index later.');
    }
    
    // ---------------------------------------------------------------------
    // UPDATE LAST SYNC TIMESTAMP
    // ---------------------------------------------------------------------
    
    await prisma.merchant.update({
      where: { id: merchantId },
      data: { lastSyncAt: new Date() },
    });
    
    // ---------------------------------------------------------------------
    // SUMMARY
    // ---------------------------------------------------------------------
    
    console.log('\n🎉 Backfill complete!');
    console.log(`   Total products in database: ${syncedProducts.length}`);
    console.log(`   Last sync: ${new Date().toISOString()}\n`);
  } catch (error: any) {
    console.error('\n❌ Backfill failed:');
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// =============================================================================
// MAIN EXECUTION
// =============================================================================

// Get merchant ID from command line arguments
const merchantId = process.argv[2];

if (!merchantId) {
  console.error('❌ Error: Merchant ID is required');
  console.error('\nUsage: npx tsx scripts/backfillProducts.ts <merchant-id>');
  console.error('\nTo find merchant IDs, run:');
  console.error('  npm run prisma:studio');
  console.error('  Open the Merchant table and copy the ID\n');
  process.exit(1);
}

// Run backfill
backfillProducts(merchantId);

/**
 * Learning Notes:
 * 
 * Why do we need backfill?
 * - Webhooks only notify us of CHANGES after the app is installed
 * - They don't send us historical data
 * - We need to fetch existing products manually
 * 
 * When to run backfill:
 * 1. When a merchant first connects their store (required)
 * 2. Periodically (e.g., nightly) to catch missed webhooks
 * 3. After fixing bugs in sync logic
 * 4. When rebuilding search index
 * 
 * Rate Limiting:
 * - Shopify has rate limits (2 req/sec for Admin API)
 * - Our getAllProducts() function has built-in delays
 * - For large stores, this can take 10+ minutes
 * - That's why we run it in background, not during OAuth
 * 
 * Error Handling:
 * - We log errors but continue processing
 * - One bad product shouldn't fail the entire sync
 * - Errors are counted and reported at the end
 * 
 * Progress Tracking:
 * - We show progress every 50 products
 * - For large stores, this lets us know it's still working
 * - In production, you'd store progress in database
 * 
 * Production Improvements:
 * 1. Add to job queue (Bull/BullMQ) instead of direct script
 * 2. Store progress in database for UI display
 * 3. Add retry logic for failed products
 * 4. Implement checkpointing (resume from where it left off)
 * 5. Send notification when complete (email or in-app)
 * 6. Add option to backfill specific product IDs
 * 
 * TypeScript with Node Scripts:
 * - We use tsx to run TypeScript directly
 * - No need to compile to JavaScript first
 * - Great for utility scripts and one-off tasks
 */

