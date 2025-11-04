import { initializeSearchCollection } from '../src/lib/search';

async function main() {
  console.log('🔍 Initializing Typesense search collection...');
  
  try {
    await initializeSearchCollection();
    console.log('✅ Search collection initialized successfully!');
    console.log('\nYou can now index products with:');
    console.log('  npx tsx scripts/backfillProducts.ts <merchant-id>');
  } catch (error: any) {
    console.error('❌ Failed to initialize search collection:');
    console.error(error.message);
    process.exit(1);
  }
}

main();

