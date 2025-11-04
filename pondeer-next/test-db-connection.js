/**
 * Database Connection Test Script
 * 
 * This script tests the database connection and displays information about users in the database.
 * It helps verify that:
 * 1. The DATABASE_URL is correct
 * 2. Prisma can connect to the database
 * 3. We can query the User table
 * 4. Shows what users exist (including their roles)
 */

// Load environment variables from .env.local file
require('dotenv').config({ path: '.env.local' });

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

async function testConnection() {
  console.log('🔍 Testing database connection...\n');
  
  try {
    // Test 1: Check if we can connect to the database
    console.log('Test 1: Attempting to connect to database...');
    await prisma.$connect();
    console.log('✅ Successfully connected to database!\n');
    
    // Test 2: Count total users
    console.log('Test 2: Counting users...');
    const userCount = await prisma.user.count();
    console.log(`✅ Found ${userCount} user(s) in the database\n`);
    
    // Test 3: Fetch all users (excluding passwords for security)
    console.log('Test 3: Fetching user details...');
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
      },
    });
    
    if (users.length > 0) {
      console.log('✅ Users in database:');
      users.forEach((user, index) => {
        console.log(`\n${index + 1}. User Details:`);
        console.log(`   ID: ${user.id}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Name: ${user.firstName || 'N/A'} ${user.lastName || 'N/A'}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   Created: ${user.createdAt}`);
      });
    } else {
      console.log('⚠️  No users found in database');
    }
    
    // Test 4: Check for admin users
    console.log('\n\nTest 4: Checking for admin users...');
    const adminUsers = await prisma.user.findMany({
      where: { role: 'ADMIN' },
      select: {
        email: true,
        firstName: true,
        lastName: true,
      },
    });
    
    if (adminUsers.length > 0) {
      console.log(`✅ Found ${adminUsers.length} admin user(s):`);
      adminUsers.forEach((admin) => {
        console.log(`   - ${admin.email}`);
      });
    } else {
      console.log('⚠️  No admin users found');
    }
    
    console.log('\n\n✅ All database tests completed successfully!');
    
  } catch (error) {
    console.error('\n❌ Database connection failed!');
    console.error('Error details:', error.message);
    console.error('\nPossible issues:');
    console.error('1. DATABASE_URL in .env.local is incorrect');
    console.error('2. Database server is not accessible');
    console.error('3. Tables do not exist (need to run migrations)');
    console.error('4. Network connectivity issues\n');
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();

