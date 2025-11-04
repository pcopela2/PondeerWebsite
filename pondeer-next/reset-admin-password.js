/**
 * Admin Password Reset Script
 * 
 * This script allows you to reset the password for the admin user.
 * Run this if you've forgotten the admin password or need to set a new one.
 * 
 * Usage: node reset-admin-password.js
 */

// Load environment variables from .env.local file
require('dotenv').config({ path: '.env.local' });

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const readline = require('readline');

const prisma = new PrismaClient();

// Create interface for reading user input from terminal
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

/**
 * Prompts the user for input and returns their response
 * @param {string} question - The question to ask the user
 * @returns {Promise<string>} The user's response
 */
function question(query) {
  return new Promise((resolve) => {
    rl.question(query, resolve);
  });
}

/**
 * Hashes a password using bcrypt
 * @param {string} password - The plain text password to hash
 * @returns {Promise<string>} The hashed password
 */
async function hashPassword(password) {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

/**
 * Main function that handles the password reset process
 */
async function resetAdminPassword() {
  console.log('🔐 Admin Password Reset Tool\n');
  
  try {
    // Step 1: Get the admin user email
    console.log('Step 1: Finding admin user...');
    const adminEmail = await question('Enter admin email (default: parkerobx@gmail.com): ');
    const emailToUse = adminEmail.trim() || 'parkerobx@gmail.com';
    
    // Step 2: Find the admin user in the database
    const adminUser = await prisma.user.findUnique({
      where: { email: emailToUse.toLowerCase() },
    });
    
    if (!adminUser) {
      console.error(`❌ No user found with email: ${emailToUse}`);
      console.log('\nAvailable users:');
      const allUsers = await prisma.user.findMany({
        select: { email: true, role: true },
      });
      allUsers.forEach(u => console.log(`   - ${u.email} (${u.role})`));
      rl.close();
      process.exit(1);
    }
    
    console.log(`✅ Found user: ${adminUser.email} (${adminUser.role})\n`);
    
    // Step 3: Get the new password
    console.log('Step 2: Setting new password...');
    const newPassword = await question('Enter new password (min 8 characters): ');
    
    // Validate password length
    if (newPassword.length < 8) {
      console.error('❌ Password must be at least 8 characters long');
      rl.close();
      process.exit(1);
    }
    
    // Step 4: Confirm the new password
    const confirmPassword = await question('Confirm new password: ');
    
    if (newPassword !== confirmPassword) {
      console.error('❌ Passwords do not match!');
      rl.close();
      process.exit(1);
    }
    
    // Step 5: Hash the password and update the database
    console.log('\nStep 3: Updating password in database...');
    const hashedPassword = await hashPassword(newPassword);
    
    await prisma.user.update({
      where: { id: adminUser.id },
      data: { password: hashedPassword },
    });
    
    console.log('✅ Password updated successfully!\n');
    console.log('You can now log in with:');
    console.log(`   Email: ${emailToUse}`);
    console.log(`   Password: ${newPassword}`);
    console.log('\n🌐 Go to: http://localhost:3000/login');
    
  } catch (error) {
    console.error('\n❌ Error resetting password:', error.message);
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

// Run the password reset function
resetAdminPassword();

