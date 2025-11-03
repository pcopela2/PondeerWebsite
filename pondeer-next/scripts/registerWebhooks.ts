// =============================================================================
// WEBHOOK REGISTRATION SCRIPT
// =============================================================================
// This script registers webhooks with Shopify for all active merchants

/**
 * What are webhooks?
 * 
 * Webhooks are like notifications. When something happens in a Shopify store
 * (product created, updated, deleted), Shopify sends a POST request to our app.
 * 
 * This keeps our product catalog in sync automatically without constantly
 * polling Shopify's API.
 * 
 * When to run this script:
 * 1. After deploying to production (webhooks need public URL)
 * 2. After changing SHOPIFY_APP_URL environment variable
 * 3. If webhooks stop working (Shopify might have unregistered them)
 * 
 * Usage:
 * npx tsx scripts/registerWebhooks.ts [merchant-id]
 * 
 * Examples:
 * npx tsx scripts/registerWebhooks.ts              # All merchants
 * npx tsx scripts/registerWebhooks.ts cm1abc123    # Specific merchant
 */

import prisma from '../src/lib/db';
import { decryptToken } from '../src/lib/encryption';
import { registerWebhook } from '../src/lib/shopify';

// Webhook topics we want to subscribe to
const WEBHOOK_TOPICS = [
  'products/create',   // When a new product is added
  'products/update',   // When a product is modified
  'products/delete',   // When a product is deleted
  'app/uninstalled',   // When merchant uninstalls our app
];

async function registerWebhooksForMerchant(
  merchantId: string,
  shopDomain: string,
  accessToken: string
) {
  console.log(`\n📡 Registering webhooks for: ${shopDomain}`);
  
  // Get webhook URL from environment
  const webhookUrl = `${process.env.SHOPIFY_APP_URL}/api/shopify/webhooks`;
  
  console.log(`   Webhook URL: ${webhookUrl}\n`);
  
  let successCount = 0;
  let errorCount = 0;
  
  for (const topic of WEBHOOK_TOPICS) {
    try {
      const result = await registerWebhook(shopDomain, accessToken, topic, webhookUrl);
      
      if (result.webhook) {
        console.log(`   ✅ ${topic}`);
        successCount++;
      } else {
        console.log(`   ⚠️  ${topic} - Already registered`);
        successCount++;
      }
    } catch (error: any) {
      // Check if webhook already exists (not actually an error)
      if (error.message?.includes('already exists')) {
        console.log(`   ✅ ${topic} (already registered)`);
        successCount++;
      } else {
        console.error(`   ❌ ${topic} - ${error.message}`);
        errorCount++;
      }
    }
  }
  
  return { successCount, errorCount };
}

async function registerAllWebhooks(specificMerchantId?: string) {
  console.log('🚀 Webhook Registration Tool\n');
  
  // Validate webhook URL
  const webhookUrl = process.env.SHOPIFY_APP_URL;
  if (!webhookUrl) {
    console.error('❌ Error: SHOPIFY_APP_URL is not set in environment variables');
    console.error('\nWebhooks require a public URL. Set SHOPIFY_APP_URL to your deployed app URL.');
    console.error('Example: https://pondeer.vercel.app\n');
    process.exit(1);
  }
  
  // Warn if using localhost (webhooks won't work)
  if (webhookUrl.includes('localhost') || webhookUrl.includes('127.0.0.1')) {
    console.warn('⚠️  WARNING: SHOPIFY_APP_URL is set to localhost!');
    console.warn('   Shopify cannot send webhooks to localhost.');
    console.warn('   Use ngrok for local testing: https://ngrok.com/\n');
    console.warn('   Continuing anyway...\n');
  }
  
  try {
    // ---------------------------------------------------------------------
    // FETCH MERCHANTS
    // ---------------------------------------------------------------------
    
    let merchants;
    
    if (specificMerchantId) {
      // Register for specific merchant only
      const merchant = await prisma.merchant.findUnique({
        where: { id: specificMerchantId },
      });
      
      if (!merchant) {
        console.error(`❌ Error: Merchant not found with ID: ${specificMerchantId}`);
        process.exit(1);
      }
      
      merchants = [merchant];
      console.log(`📋 Registering webhooks for 1 merchant\n`);
    } else {
      // Register for all active merchants
      merchants = await prisma.merchant.findMany({
        where: { status: 'ACTIVE' },
      });
      
      console.log(`📋 Found ${merchants.length} active merchant(s)\n`);
    }
    
    if (merchants.length === 0) {
      console.log('ℹ️  No merchants found. Connect a store first!\n');
      process.exit(0);
    }
    
    // ---------------------------------------------------------------------
    // REGISTER WEBHOOKS FOR EACH MERCHANT
    // ---------------------------------------------------------------------
    
    let totalSuccess = 0;
    let totalErrors = 0;
    
    for (const merchant of merchants) {
      try {
        // Decrypt access token
        const accessToken = decryptToken(merchant.accessToken);
        
        // Register webhooks
        const { successCount, errorCount } = await registerWebhooksForMerchant(
          merchant.id,
          merchant.shopDomain,
          accessToken
        );
        
        totalSuccess += successCount;
        totalErrors += errorCount;
      } catch (error: any) {
        console.error(`\n❌ Failed to process merchant ${merchant.shopDomain}:`);
        console.error(`   ${error.message}\n`);
        totalErrors += WEBHOOK_TOPICS.length;
      }
    }
    
    // ---------------------------------------------------------------------
    // SUMMARY
    // ---------------------------------------------------------------------
    
    console.log('\n' + '='.repeat(60));
    console.log('📊 Registration Summary');
    console.log('='.repeat(60));
    console.log(`   Merchants processed: ${merchants.length}`);
    console.log(`   ✅ Successful: ${totalSuccess}`);
    if (totalErrors > 0) {
      console.log(`   ❌ Errors: ${totalErrors}`);
    }
    console.log('='.repeat(60) + '\n');
    
    if (totalErrors > 0) {
      console.log('⚠️  Some webhooks failed to register.');
      console.log('   Check the errors above for details.\n');
    } else {
      console.log('🎉 All webhooks registered successfully!\n');
    }
  } catch (error: any) {
    console.error('\n❌ Script failed:');
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// =============================================================================
// MAIN EXECUTION
// =============================================================================

// Get optional merchant ID from command line
const merchantId = process.argv[2];

// Run registration
registerAllWebhooks(merchantId);

/**
 * Learning Notes:
 * 
 * Why register webhooks programmatically?
 * - We could register them manually in Shopify admin
 * - But that's tedious and error-prone
 * - This script automates it for all merchants at once
 * - Useful after deployment or configuration changes
 * 
 * Webhook Topics Explained:
 * 
 * products/create:
 * - Triggered when merchant adds a new product
 * - We create it in our database and search index
 * 
 * products/update:
 * - Triggered when merchant changes product info
 * - We update our database and search index
 * 
 * products/delete:
 * - Triggered when merchant deletes a product
 * - We remove it from our database and search index
 * 
 * app/uninstalled:
 * - Triggered when merchant uninstalls our app
 * - We mark their account as inactive
 * - We stop showing their products to customers
 * 
 * Webhook URL Requirements:
 * - Must be HTTPS in production (not HTTP)
 * - Must be publicly accessible (not localhost)
 * - Must return 200 status code quickly
 * - Shopify expects response within 5 seconds
 * 
 * Local Development with ngrok:
 * 
 * 1. Install ngrok: https://ngrok.com/download
 * 2. Run your app: npm run dev
 * 3. In another terminal: ngrok http 3000
 * 4. Copy the https URL (e.g., https://abc123.ngrok.io)
 * 5. Set SHOPIFY_APP_URL to that URL
 * 6. Run this script to register webhooks
 * 7. Test by creating/updating products in Shopify
 * 
 * Verifying Webhooks Work:
 * 
 * 1. Register webhooks with this script
 * 2. Go to your Shopify store admin
 * 3. Create a test product
 * 4. Check your webhook logs:
 *    - npm run prisma:studio
 *    - Open WebhookLog table
 *    - Look for recent entries
 * 5. Check your Product table for the new product
 * 
 * Troubleshooting:
 * 
 * "Webhook already exists":
 * - Not an error! The webhook is already registered
 * - Shopify prevents duplicate webhooks automatically
 * 
 * "Invalid webhook address":
 * - Make sure SHOPIFY_APP_URL is set correctly
 * - Must be HTTPS (not HTTP) in production
 * - Must be publicly accessible
 * 
 * Webhooks not being delivered:
 * - Check Shopify admin → Settings → Notifications → Webhooks
 * - Look for failed deliveries (red X icon)
 * - Click on failed webhook to see error details
 * - Common issue: HMAC verification failed (check SHOPIFY_API_SECRET)
 * 
 * Production Considerations:
 * - Run this script after every deployment
 * - Or better: Add to deployment script/CI/CD pipeline
 * - Monitor webhook delivery success rate
 * - Set up alerts for high failure rates
 * - Implement webhook retry logic in your handler
 */

