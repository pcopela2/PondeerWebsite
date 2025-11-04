/**
 * Test Database Connection Script
 * 
 * This script tests the Supabase database connection and verifies
 * that we can connect and query the database.
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: ['query', 'error', 'warn'],
});

async function testConnection() {
  console.log('🔍 Testing Supabase database connection...\n');

  try {
    // Test 1: Simple query
    console.log('Test 1: Running simple SELECT query...');
    const result = await prisma.$queryRaw`SELECT 1 as test`;
    console.log('✅ Connection successful! Result:', result);

    // Test 2: Check if tables exist
    console.log('\nTest 2: Checking for existing tables...');
    const tables = await prisma.$queryRaw<Array<{ tablename: string }>>`
      SELECT tablename 
      FROM pg_tables 
      WHERE schemaname = 'public'
      ORDER BY tablename
    `;
    console.log(`✅ Found ${tables.length} tables:`);
    tables.forEach(table => {
      console.log(`   - ${table.tablename}`);
    });

    // Test 3: Check if PageConfig table exists
    console.log('\nTest 3: Checking for PageConfig table...');
    const pageConfigExists = tables.some(t => t.tablename === 'page_configs');
    if (pageConfigExists) {
      console.log('✅ PageConfig table exists');
      
      // Count records
      const count = await prisma.$queryRaw<Array<{ count: bigint }>>`
        SELECT COUNT(*) as count FROM page_configs
      `;
      console.log(`   Records in PageConfig: ${count[0].count}`);
    } else {
      console.log('⚠️  PageConfig table does not exist - migration needed');
    }

    // Test 4: Check User table (should exist)
    console.log('\nTest 4: Checking for User table...');
    const userExists = tables.some(t => t.tablename === 'users');
    if (userExists) {
      console.log('✅ Users table exists');
      
      const userCount = await prisma.user.count();
      console.log(`   Total users in database: ${userCount}`);
    } else {
      console.log('❌ Users table does not exist - database may need initial setup');
    }

    console.log('\n✅ All connection tests passed!');
    console.log('\n📝 Next steps:');
    if (!pageConfigExists) {
      console.log('   1. Run: npx prisma migrate dev --name add-page-builder');
    } else {
      console.log('   1. Database is ready - migration already applied');
    }
    console.log('   2. Generate Prisma client: npx prisma generate');
    console.log('   3. Start testing the app!');

  } catch (error: any) {
    console.error('\n❌ Connection test failed!');
    console.error('Error:', error.message);
    
    if (error.code === 'P1001') {
      console.error('\n🔧 Troubleshooting:');
      console.error('   1. Verify Supabase project is running (not paused)');
      console.error('   2. Check DATABASE_URL in .env file');
      console.error('   3. Verify password is correct');
      console.error('   4. Try connection pooling URL (port 6543) if available');
      console.error('   5. Check Supabase dashboard for correct connection string');
    } else if (error.code === 'P1000') {
      console.error('\n🔧 Database authentication failed:');
      console.error('   1. Check password in DATABASE_URL');
      console.error('   2. Verify database user has correct permissions');
    }
    
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();
