# 🧪 Testing Guide - Pondeer Platform

## Quick Start Testing

### 1. Install Dependencies

```bash
cd pondeer-next
npm install
```

### 2. Set Up Environment

Copy `.env.example` to `.env.local` and fill in:

**Required for basic testing:**
- DATABASE_URL (Supabase)
- JWT_SECRET (run: `openssl rand -base64 32`)
- ENCRYPTION_KEY (run: `openssl rand -base64 32`)

**Optional for full features:**
- SHOPIFY_* (for store connections)
- TYPESENSE_* (for search)

### 3. Initialize Database

```bash
npm run prisma:migrate
npm run prisma:generate
```

### 4. Start Development Server

```bash
npm run dev
```

Visit: http://localhost:3000

---

## Feature Testing Checklist

### Authentication

- [ ] **Register New User**
  - Go to `/register`
  - Create account with email/password
  - Verify redirect to shop page
  - Check user in database (Prisma Studio)

- [ ] **Login**
  - Go to `/login`
  - Login with credentials
  - Verify redirect to previous page
  - Check auth cookie in browser

- [ ] **Logout**
  - Click account dropdown
  - Click "Sign Out"
  - Verify redirect to home
  - Cookie should be cleared

- [ ] **Protected Routes**
  - Try accessing `/profile` without login
  - Should redirect to `/login?from=/profile`
  - Login and verify redirect back

### Product Browsing

- [ ] **Shop Page**
  - Visit `/shop`
  - Products should load (if any in database)
  - Filters should work
  - Mobile filter panel works

- [ ] **Search**
  - Type in header search bar
  - Preview results should appear
  - Click "View all results"
  - Verify search page shows results

- [ ] **Product Detail**
  - Click a product card
  - Verify product details load
  - Verify store information shows
  - Related products carousel appears

### Shopping Cart

- [ ] **Add to Cart**
  - Click "Add to Cart" on product
  - Cart icon count increases
  - Item appears in cart page

- [ ] **Update Quantity**
  - Go to `/cart`
  - Increase/decrease quantity
  - Verify total updates

- [ ] **Remove Item**
  - Click trash icon
  - Item removed from cart
  - Cart count updates

- [ ] **Multi-Store Grouping**
  - Add products from different stores
  - Verify grouping by store on cart page
  - Subtotals shown per store

### Checkout

- [ ] **Checkout Flow**
  - Go to `/checkout`
  - Verify stores grouped correctly
  - Click "Checkout with [Store]" button
  - Verify new tab opens (placeholder URL)

### Location Features

- [ ] **Set Location**
  - Click "Deliver to" in header
  - Enter ZIP code
  - Verify modal closes
  - Location updates in header

- [ ] **Set Radius**
  - Click "Deliver to" again
  - Select different radius
  - Verify products filter by distance

### Merchant Features

- [ ] **Create Merchant Account**
  - Register with role: STORE_OWNER
  - Or change existing user role to STORE_OWNER in database

- [ ] **Access Merchant Dashboard**
  - Login as STORE_OWNER
  - Go to `/my-store`
  - Should see "Connect Shopify Store" form

- [ ] **Connect Shopify Store** (Requires Shopify app setup)
  - Enter shop domain
  - Click connect
  - Authorize on Shopify
  - Verify redirect back
  - Products start syncing

- [ ] **View Products**
  - Products table shows synced items
  - Status indicators correct
  - Inventory counts displayed

### Admin Features

- [ ] **Create Admin Account**
  - Register or update user role to ADMIN in database
  - Login as admin

- [ ] **Access Admin Dashboard**
  - Go to `/admin`
  - Verify stats load
  - Check merchant list
  - View webhook logs

- [ ] **Merchant Management**
  - Go to `/admin/merchants`
  - View all merchants
  - Check statuses

- [ ] **Webhook Logs**
  - Go to `/admin/webhooks`
  - View recent webhooks
  - Click to see details
  - Verify payload display

---

## API Endpoint Testing

Use curl or Postman to test API endpoints:

### Authentication Endpoints

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","firstName":"Test"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' \
  -c cookies.txt

# Get current user
curl http://localhost:3000/api/auth/me \
  -b cookies.txt

# Logout
curl -X POST http://localhost:3000/api/auth/logout \
  -b cookies.txt
```

### Search Endpoint

```bash
# Search all products
curl http://localhost:3000/api/search

# Search with query
curl "http://localhost:3000/api/search?q=shirt"

# Search with filters
curl "http://localhost:3000/api/search?q=phone&categories=ELECTRONICS&minPrice=100&maxPrice=500"
```

### Product Endpoint

```bash
# Get product by ID
curl http://localhost:3000/api/products/[product-id]
```

---

## Database Testing

### Using Prisma Studio

```bash
npm run prisma:studio
```

Open http://localhost:5555

**Check:**
- [ ] Users table has entries
- [ ] Products table populated (after merchant connects)
- [ ] Orders table (after purchases)
- [ ] Webhook logs (after events)
- [ ] Sessions table (active logins)

### Direct Database Queries

```bash
# Connect to database
psql "postgresql://postgres:[PASSWORD]@..."

# Check tables
\dt

# Count products
SELECT COUNT(*) FROM products;

# View merchants
SELECT * FROM merchants;

# View webhook logs
SELECT topic, processed, created_at FROM webhook_logs ORDER BY created_at DESC LIMIT 10;
```

---

## Integration Testing

### Shopify Webhook Testing

1. **Using ngrok (for local testing)**
   ```bash
   # Install ngrok
   npm install -g ngrok
   
   # Expose local server
   ngrok http 3000
   
   # Copy HTTPS URL (e.g., https://abc123.ngrok.io)
   # Update SHOPIFY_APP_URL in .env.local
   # Re-register webhooks
   npx tsx scripts/registerWebhooks.ts
   ```

2. **Test Webhook Delivery**
   - Go to Shopify admin
   - Create a test product
   - Check webhook logs: `npm run prisma:studio`
   - Verify product appears in database
   - Check search index updated

3. **Test Product Update**
   - Edit product in Shopify
   - Verify updates in database
   - Search for product to confirm index updated

4. **Test Product Delete**
   - Delete product in Shopify
   - Verify removed from database
   - Verify removed from search index

### Search Testing

1. **Initialize Search Collection**
   ```bash
   npx tsx scripts/initSearch.ts
   ```

2. **Index Products**
   ```bash
   # After merchant connects and products sync
   # Or run backfill manually
   npx tsx scripts/backfillProducts.ts [merchant-id]
   ```

3. **Test Search Queries**
   - Search by keyword
   - Filter by category
   - Filter by price range
   - Location-based search

---

## Performance Testing

### Load Testing

Use Apache Bench or Artillery:

```bash
# Test search endpoint
ab -n 100 -c 10 http://localhost:3000/api/search?q=test

# Test product page
ab -n 100 -c 10 http://localhost:3000/api/products/[id]
```

**Expected Performance:**
- API routes: < 200ms
- Search queries: < 100ms
- Page loads: < 1s

### Database Performance

Monitor in Supabase dashboard:
- Query execution time
- Connection pool usage
- Table sizes

---

## Security Testing

### Authentication Security

- [ ] Passwords are hashed (check database)
- [ ] JWT tokens expire correctly
- [ ] httpOnly cookies set
- [ ] Can't access protected routes without auth
- [ ] Role-based access working

### Shopify Integration Security

- [ ] HMAC verification working
- [ ] Can't bypass OAuth with fake params
- [ ] Tokens encrypted in database
- [ ] Webhook signature verification working

### Input Validation

- [ ] SQL injection prevented (Prisma handles this)
- [ ] XSS prevented (React escapes by default)
- [ ] Email validation working
- [ ] Password strength requirements enforced

---

## Known Issues & Workarounds

### Issue: Typesense not configured
**Symptom:** Search returns 503 error
**Solution:** 
- Set up Typesense (local or cloud)
- Add credentials to `.env.local`
- Run `npx tsx scripts/initSearch.ts`

### Issue: Products not syncing
**Symptom:** Webhook logs show errors
**Solution:**
- Check HMAC_SECRET matches Shopify
- Verify webhook URLs are HTTPS
- Check webhook logs for error details

### Issue: Can't connect to database
**Symptom:** Prisma errors on startup
**Solution:**
- Verify DATABASE_URL is correct
- Use DATABASE_URL_POOLED for serverless
- Check Supabase project is running

---

## Testing Production Deployment

After deploying to Vercel:

```bash
# Test production endpoints
curl https://your-domain.vercel.app/api/search

# Test with authentication
curl -X POST https://your-domain.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

---

## Continuous Integration (Future)

Set up GitHub Actions for:
- Automated testing on PR
- Type checking
- Linting
- Database migration checks
- Deployment to staging environment

---

**Testing complete? Review all checkboxes and proceed to production! ✅**

