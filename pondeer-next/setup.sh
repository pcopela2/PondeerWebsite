#!/bin/bash

# Pondeer Platform - Quick Setup Script
# This script automates the initial setup process

echo "🚀 Pondeer Platform Setup"
echo "=========================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js found: $(node --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install
echo "✅ Dependencies installed"
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "⚠️  .env.local not found"
    echo "📝 Creating .env.local from template..."
    cp ../.env.example .env.local
    
    echo ""
    echo "⚠️  IMPORTANT: You must configure .env.local with your credentials!"
    echo ""
    echo "Required variables:"
    echo "  - DATABASE_URL (from Supabase)"
    echo "  - NEXT_PUBLIC_SUPABASE_URL (from Supabase)"
    echo "  - NEXT_PUBLIC_SUPABASE_ANON_KEY (from Supabase)"
    echo "  - SUPABASE_SERVICE_ROLE_KEY (from Supabase)"
    echo ""
    echo "Run these to generate secrets:"
    echo "  JWT_SECRET=\$(openssl rand -base64 32)"
    echo "  ENCRYPTION_KEY=\$(openssl rand -base64 32)"
    echo ""
    echo "Press Enter when you've configured .env.local..."
    read
fi

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npm run prisma:generate
echo "✅ Prisma client generated"
echo ""

# Ask about database migration
echo "🗄️  Database Setup"
echo "Do you want to run database migrations now? (y/n)"
read -r response

if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
    echo "Running migrations..."
    npm run prisma:migrate
    echo "✅ Database initialized"
else
    echo "⚠️  Skipped migrations. Run manually with: npm run prisma:migrate"
fi

echo ""
echo "=========================="
echo "🎉 Setup Complete!"
echo "=========================="
echo ""
echo "Next steps:"
echo "1. Start the development server:"
echo "   npm run dev"
echo ""
echo "2. Open your browser:"
echo "   http://localhost:3000"
echo ""
echo "3. Create your admin account:"
echo "   - Register at /register"
echo "   - Update role to ADMIN in database"
echo ""
echo "4. Read the docs:"
echo "   - README.md - Overview"
echo "   - TESTING.md - Testing guide"
echo "   - DEPLOYMENT.md - Production deployment"
echo ""
echo "Happy coding! 🚀"

