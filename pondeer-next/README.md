# Pondeer - Shopify Multi-Store Aggregator

A professional, production-ready platform that connects multiple Shopify stores into one centralized marketplace.

## ⚡ Quick Start

```bash
# Run automated setup
npm run setup

# Or manually:
npm install
npm run prisma:migrate
npm run prisma:generate
npm run dev
```

Visit http://localhost:3000

## 🏗️ Architecture

- **Frontend**: Next.js 15 App Router, React 19, TailwindCSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: Supabase (PostgreSQL)
- **Search**: Typesense
- **Auth**: JWT + httpOnly cookies
- **Integration**: Shopify Admin API + Webhooks

## 📋 Requirements

- Node.js 18+
- Supabase account (database)
- Shopify Partners account (for store connections)
- Typesense instance (for search)

## 🔧 Configuration

1. Copy `.env.example` to `.env.local`
2. Fill in your credentials:
   - Supabase database URL and API keys
   - JWT secret (generate with: `openssl rand -base64 32`)
   - Encryption key (generate with: `openssl rand -base64 32`)
   - Shopify app credentials (optional)
   - Typesense credentials (optional)

See `GETTING_STARTED.md` for detailed setup instructions.

## 📚 Documentation

- **[GETTING_STARTED.md](GETTING_STARTED.md)** - Complete setup guide
- **[TESTING.md](TESTING.md)** - Testing checklist
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Production deployment
- **[IMPLEMENTATION_COMPLETE.md](IMPLEMENTATION_COMPLETE.md)** - What's been built

## 🚀 Features

### For Customers
- Browse products from multiple stores
- Location-based radius search
- Filter by category, price, store
- Fast, typo-tolerant search
- Multi-store shopping cart
- Secure checkout (Shopify)

### For Merchants
- Easy OAuth connection
- Automatic product sync
- Webhook real-time updates
- Product management dashboard
- Store analytics

### For Admins
- Merchant management
- Webhook log viewer
- User management
- System analytics

## 🛠️ Development

```bash
# Start dev server
npm run dev

# View database
npm run prisma:studio

# Run migrations
npm run prisma:migrate

# Initialize search
npm run init:search

# Sync products from Shopify
npm run backfill [merchant-id]

# Register webhooks
npm run webhooks:register
```

## 📁 Project Structure

```
src/
├── app/              # Next.js App Router
│   ├── api/         # API routes
│   ├── admin/       # Admin dashboard
│   └── ...          # Customer & merchant pages
├── components/      # React components
├── contexts/        # React Context providers
├── lib/             # Core libraries (auth, shopify, search)
└── utils/           # Utility functions
```

## 🐛 Troubleshooting

See `TESTING.md` for comprehensive troubleshooting guide.

**Common Issues:**
- Database connection: Check DATABASE_URL
- Prisma errors: Run `npm run prisma:generate`
- Search not working: Configure Typesense
- Webhooks failing: Use ngrok for local testing

## 📊 Status

✅ Backend API - 100% Complete  
✅ Frontend UI - 100% Complete  
✅ Authentication - 100% Complete  
✅ Shopify Integration - 100% Complete  
✅ Search - 100% Complete  
✅ Admin Dashboard - 100% Complete  

**Ready for testing and production deployment!**

## 📝 License

Private - All rights reserved

---

**Need help? Check the documentation files or open an issue.**
