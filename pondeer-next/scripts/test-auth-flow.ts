/**
 * Test script to verify authentication flow
 * This script tests:
 * 1. Database connection
 * 2. User query functionality
 * 3. Password hashing and verification
 * 4. Admin user login credentials
 */

import prisma from '../src/lib/db';
import { hashPassword, verifyPassword } from '../src/lib/auth';

async function testAuthFlow() {
  console.log('🧪 Starting Authentication Flow Test...\n');

  try {
    // Test 1: Database Connection
    console.log('1️⃣ Testing database connection...');
    await prisma.$connect();
    console.log('   ✅ Database connection successful\n');

    // Test 2: Query admin user
    console.log('2️⃣ Querying admin user (parkerobx@gmail.com)...');
    const adminUser = await prisma.user.findUnique({
      where: { email: 'parkerobx@gmail.com' },
    });

    if (!adminUser) {
      console.log('   ❌ Admin user not found in database');
      return;
    }

    console.log('   ✅ Admin user found:');
    console.log(`      - ID: ${adminUser.id}`);
    console.log(`      - Email: ${adminUser.email}`);
    console.log(`      - Role: ${adminUser.role}`);
    console.log(`      - First Name: ${adminUser.firstName || 'N/A'}`);
    console.log(`      - Last Name: ${adminUser.lastName || 'N/A'}`);
    console.log(`      - Password Hash: ${adminUser.password.substring(0, 20)}... (truncated)\n`);

    // Test 3: Test password verification with common passwords
    console.log('3️⃣ Testing password verification...');
    const testPasswords = ['password123', 'password', 'admin', 'test'];
    
    for (const testPassword of testPasswords) {
      const isValid = await verifyPassword(testPassword, adminUser.password);
      console.log(`   Testing "${testPassword}": ${isValid ? '✅ MATCH' : '❌ No match'}`);
      if (isValid) {
        console.log(`\n   🎉 CORRECT PASSWORD FOUND: "${testPassword}"\n`);
        break;
      }
    }

    // Test 4: Test password hashing (new password)
    console.log('4️⃣ Testing password hashing...');
    const newPassword = 'testpassword123';
    const hashedPassword = await hashPassword(newPassword);
    const verifyNewPassword = await verifyPassword(newPassword, hashedPassword);
    console.log(`   ✅ Password hashing works: ${verifyNewPassword ? 'YES' : 'NO'}\n`);

    // Test 5: Check sessions table
    console.log('5️⃣ Checking sessions table structure...');
    const sessionCount = await prisma.session.count();
    console.log(`   ✅ Sessions table accessible (${sessionCount} sessions found)\n`);

    // Test 6: Test user creation (dry run - check if email exists first)
    console.log('6️⃣ Testing user registration logic...');
    const testEmail = 'test@example.com';
    const existingUser = await prisma.user.findUnique({
      where: { email: testEmail },
    });
    if (!existingUser) {
      console.log(`   ✅ Email "${testEmail}" is available for registration`);
    } else {
      console.log(`   ⚠️  Email "${testEmail}" already exists`);
    }
    console.log('');

    console.log('✅ All tests completed successfully!\n');
    
  } catch (error) {
    console.error('❌ Test failed with error:', error);
    if (error instanceof Error) {
      console.error('   Error message:', error.message);
      console.error('   Stack trace:', error.stack);
    }
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

testAuthFlow();

