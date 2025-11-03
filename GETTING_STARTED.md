# 🚀 Getting Started with Pondeer

Welcome! This guide will get you up and running in 30 minutes.

## ⚡ Quick Setup (5 Steps)

### Step 1: Install Dependencies

```bash
cd pondeer-next
npm install
```

This installs all required packages including Next.js, Prisma, Supabase client, and more.

### Step 2: Set Up Supabase (5 minutes)

1. Go to https://supabase.com/ and sign up (free tier is perfect)
2. Create a new project (choose a name and password)
3. Wait 2 minutes for project to initialize
4. Go to Project Settings → Database
   - Copy "Connection string" (Transaction mode)
   - Copy "Connection pooling string" (Session mode)
5. Go to Project Settings → API
   - Copy "Project URL"
   - Copy "anon public" key
   - Copy "service_role" key (⚠️ Keep this secret!)

### Step 3: Set Up Shopify (5 minutes)

1. Go to https://partners.shopify.com/ and sign up
2. Create a **development store**:
   - Partners → Stores → Add store → Development store
   - Fill in details (this is your test store)
3. Create a **custom app**:
   - Partners → Apps → Create app → Create app manually
   - Name: "Pondeer Dev" (or anything you like)
   - App URL: `http://localhost:3000`
4. Configure **OAuth**:
   - App Configuration → URLs
   - Allowed redirection URL: `http://localhost:3000/api/shopify/callback`
   - Admin API scopes: `read_products`, `read_product_listings`, `read_inventory`, `write_products`
5. Get **credentials**:
   - Copy "API key"
   - Copy "API secret key"

### Step 4: Configure Environment

```bash
# Copy the example env file
cp ../.env.example .env.local

# Edit .env.local with your favorite editor
nano .env.local  # or code .env.local
```

**Required variables to fill in:**

```bash
# Supabase (from Step 2)
DATABASE_URL="postgresql://postgres:YOUR-PASSWORD@..."
DATABASE_URL_POOLED="postgresql://postgres:YOUR-PASSWORD@..."
NEXT_PUBLIC_SUPABASE_URL="https://xxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-key"

# Shopify (from Step 3)
SHOPIFY_API_KEY="your-api-key"
SHOPIFY_API_SECRET="your-api-secret"
SHOPIFY_APP_URL="http://localhost:3000"

# Generate these (run the commands)
JWT_SECRET="$(openssl rand -base64 32)"
ENCRYPTION_KEY="$(openssl rand -base64 32)"
```

**For now, skip Typesense** - we'll set it up later. Search won't work, but everything else will.

### Step 5: Initialize Database

```bash
# Create database tables
npm run prisma:migrate

# Generate Prisma client
npm run prisma:generate

# (Optional) Open Prisma Studio to see your database
npm run prisma:studio
```

## 🎉 You're Ready!

```bash
npm run dev
```

Visit http://localhost:3000 - your app is running!

---

## 🧪 Testing the Setup

### Test 1: Create Admin User

1. Go to http://localhost:3000/register
2. Sign up with any email/password
3. Open Prisma Studio: `npm run prisma:studio`
4. Go to `User` table
5. Find your user and change `role` to `ADMIN`
6. Refresh the app

### Test 2: Test API Endpoints

```bash
# Register a user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' \
  -c cookies.txt

# Get current user
curl http://localhost:3000/api/auth/me -b cookies.txt
```

### Test 3: Connect Test Store (Coming Soon)

Once you build the UI, you'll be able to:
1. Log in as a STORE_OWNER
2. Go to "My Store"
3. Click "Connect Shopify Store"
4. Authorize your development store
5. Products will sync automatically!

---

## 📦 What You Have Now

### ✅ Working Backend
- User authentication (register, login, logout)
- Protected API routes
- Database with proper schema
- Shopify OAuth ready
- Webhook handler ready
- Search infrastructure ready

### ⏳ Needs UI
- Login/Register pages
- Home page with products
- Shop page with filters
- Product detail pages
- Cart and checkout
- Merchant dashboard
- Admin panel

---

## 🎨 Next: Build the UI

The Vite app in the root directory has all the UI components you need. Now you need to:

1. **Migrate the components** from `/components/` to `/pondeer-next/src/components/`
2. **Convert to Server/Client Components** (Next.js 15 pattern)
3. **Update data fetching** to use your new API routes
4. **Migrate pages** from `/pages/` to `/pondeer-next/src/app/`

### Migration Priority

1. **Auth Pages** (login, register) - So you can test authentication
2. **App Layout** (header, footer) - Navigation structure
3. **HomePage** - Display products (mock data first)
4. **ShopPage** - Main shopping interface
5. **Product Detail** - Individual product pages
6. **Cart & Checkout** - E-commerce flow
7. **Merchant Dashboard** - Store management
8. **Admin Panel** - System administration

---

## 🔧 Common Issues

### "Prisma Client not found"
```bash
npm run prisma:generate
```

### "Cannot connect to database"
- Check DATABASE_URL in .env.local
- Make sure you used the correct password
- Try using DATABASE_URL_POOLED instead

### "JWT_SECRET not set"
```bash
# Add to .env.local
JWT_SECRET="$(openssl rand -base64 32)"
```

### App won't start
```bash
# Clean install
rm -rf node_modules
npm install
npm run prisma:generate
npm run dev
```

---

## 📚 Learn More

- **Read the code!** Every file has extensive comments explaining concepts
- **Check out PROJECT_STATUS.md** for detailed progress
- **See pondeer-next/README.md** for in-depth setup guide
- **Use Prisma Studio** to inspect your database

---

## 💡 Pro Tips

1. **Use Prisma Studio** - It's amazing for debugging database issues
2. **Read the inline comments** - They explain WHY, not just WHAT
3. **Test early, test often** - Use curl or Postman to test APIs
4. **Start simple** - Get one page working, then build on it
5. **Ask questions** - The code is well-documented to help you learn

---

## 🎓 What You're Learning

- **Full-Stack Development** - Building both frontend and backend
- **Modern React** - Next.js 15 with Server Components
- **Type Safety** - TypeScript throughout
- **API Security** - JWT, HMAC, encryption
- **Database Design** - Relational data modeling
- **OAuth 2.0** - Third-party integrations
- **Webhooks** - Real-time event handling
- **Search Engineering** - Fast product discovery

---

**You're doing great! Keep building! 🚀**

Any questions? Read the comments in the code - they're designed to teach you!

