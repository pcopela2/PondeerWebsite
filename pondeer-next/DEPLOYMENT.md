# 🚀 Deployment Guide - Pondeer Platform

## Pre-Deployment Checklist

### 1. Local Testing Complete
- [ ] Authentication flows (register, login, logout) working
- [ ] Shopify OAuth connection working with test store
- [ ] Products syncing via webhooks
- [ ] Search functionality working
- [ ] Cart and checkout flows tested
- [ ] Admin dashboard accessible
- [ ] Merchant dashboard accessible

### 2. Environment Variables Configured
- [ ] All `.env.local` variables set
- [ ] JWT_SECRET generated (production value)
- [ ] ENCRYPTION_KEY generated (production value)
- [ ] Shopify app credentials configured
- [ ] Supabase production project ready
- [ ] Typesense production instance ready

---

## Production Deployment Steps

### Step 1: Supabase Production Setup

1. **Create Production Project**
   - Go to https://supabase.com/dashboard
   - Create new project (choose strong password)
   - Note project reference ID

2. **Run Migrations**
   ```bash
   # Set production DATABASE_URL in .env
   DATABASE_URL="postgresql://postgres:[PROD-PASSWORD]@..."
   
   # Run migrations
   npm run prisma:deploy
   ```

3. **Configure RLS Policies**
   
   Run in Supabase SQL Editor:
   
   ```sql
   -- Enable RLS on all tables
   ALTER TABLE users ENABLE ROW LEVEL SECURITY;
   ALTER TABLE merchants ENABLE ROW LEVEL SECURITY;
   ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
   ALTER TABLE products ENABLE ROW LEVEL SECURITY;
   ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
   ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
   ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
   ALTER TABLE webhook_logs ENABLE ROW LEVEL SECURITY;
   
   -- Public read for active products
   CREATE POLICY "Anyone can view active products"
   ON products FOR SELECT
   USING (status = 'ACTIVE');
   
   -- Public read for active stores
   CREATE POLICY "Anyone can view active stores"
   ON stores FOR SELECT
   USING (status = 'ACTIVE');
   
   -- Users can read their own data
   CREATE POLICY "Users can view own orders"
   ON orders FOR SELECT
   USING (auth.uid()::text = user_id);
   
   CREATE POLICY "Users can view own sessions"
   ON sessions FOR SELECT
   USING (auth.uid()::text = user_id);
   
   -- Service role bypass (automatically enabled)
   -- Our API uses service role key, which bypasses RLS
   ```

### Step 2: Typesense Production

**Option A: Typesense Cloud (Recommended)**
1. Sign up at https://cloud.typesense.org/
2. Create production cluster
3. Note credentials
4. Run: `npx tsx scripts/initSearch.ts`

**Option B: Self-Hosted**
1. Deploy to Railway, Render, or AWS
2. Use Docker image: `typesense/typesense:27.0`
3. Set API key via environment variable
4. Ensure HTTPS enabled

### Step 3: Vercel Deployment

1. **Connect GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial Pondeer platform"
   git branch -M main
   git remote add origin https://github.com/yourusername/pondeer.git
   git push -u origin main
   ```

2. **Create Vercel Project**
   - Go to https://vercel.com/new
   - Import your GitHub repository
   - Root directory: `pondeer-next`
   - Framework: Next.js
   - Build command: `npm run build`

3. **Configure Environment Variables**
   
   In Vercel dashboard → Settings → Environment Variables, add:
   
   ```
   DATABASE_URL
   DATABASE_URL_POOLED
   NEXT_PUBLIC_SUPABASE_URL
   NEXT_PUBLIC_SUPABASE_ANON_KEY
   SUPABASE_SERVICE_ROLE_KEY
   JWT_SECRET
   JWT_EXPIRES_IN
   ENCRYPTION_KEY
   SHOPIFY_API_KEY
   SHOPIFY_API_SECRET
   SHOPIFY_API_VERSION
   SHOPIFY_SCOPES
   SHOPIFY_APP_URL (https://your-domain.vercel.app)
   SHOPIFY_WEBHOOK_SECRET
   SEARCH_ENGINE
   TYPESENSE_HOST
   TYPESENSE_PORT
   TYPESENSE_PROTOCOL
   TYPESENSE_API_KEY
   NEXT_PUBLIC_APP_URL (https://your-domain.vercel.app)
   NODE_ENV (production)
   ```

4. **Deploy**
   - Vercel deploys automatically on git push
   - First deployment takes ~5 minutes

### Step 4: Update Shopify App URLs

1. Go to Shopify Partners → Your App → Configuration
2. Update App URL to: `https://your-domain.vercel.app`
3. Update Redirect URL to: `https://your-domain.vercel.app/api/shopify/callback`
4. Save changes

### Step 5: Register Production Webhooks

```bash
# Set production env vars locally
# Then run:
npx tsx scripts/registerWebhooks.ts
```

### Step 6: Custom Domain (Optional)

1. Purchase domain (e.g., pondeer.com)
2. In Vercel → Settings → Domains
3. Add your domain
4. Update DNS records as instructed
5. SSL certificate auto-provisioned
6. Update SHOPIFY_APP_URL and NEXT_PUBLIC_APP_URL

---

## Post-Deployment Tasks

### Initialize Search Index

```bash
# SSH into your server or run locally with prod credentials
npx tsx scripts/initSearch.ts
```

### Create Admin User

1. Register account on production site
2. Connect to production database:
   ```bash
   npm run prisma:studio
   ```
3. Change user role to 'ADMIN'

### Test Production

- [ ] Register new user
- [ ] Login as merchant
- [ ] Connect Shopify test store
- [ ] Verify products sync
- [ ] Test search
- [ ] Test cart and checkout
- [ ] Test admin dashboard

---

## Monitoring & Maintenance

### Vercel Analytics
- Enable in Vercel dashboard
- Monitor page views, performance

### Database Monitoring
- Supabase dashboard shows:
  - Query performance
  - Connection pool usage
  - Table sizes

### Webhook Health
- Check `/admin/webhooks` regularly
- Set up alerts for failed webhooks

### Nightly Backfill (Recommended)

Add to `vercel.json`:
```json
{
  "crons": [{
    "path": "/api/cron/backfill",
    "schedule": "0 2 * * *"
  }]
}
```

Create `/api/cron/backfill/route.ts` to run backfill for all merchants.

---

## Rollback Plan

If deployment has issues:

1. **Revert Code**
   ```bash
   git revert HEAD
   git push
   ```

2. **Database Rollback**
   ```bash
   npx prisma migrate reset
   npx prisma migrate deploy
   ```

3. **Environment Variables**
   - Check Vercel logs for missing vars
   - Verify all secrets are set correctly

---

## Security Checklist

Before going live:

- [ ] All environment variables use strong, random values
- [ ] JWT_SECRET is different from development
- [ ] ENCRYPTION_KEY is different from development
- [ ] Supabase service role key kept secure
- [ ] HTTPS enabled everywhere
- [ ] RLS policies configured
- [ ] Webhook HMAC verification working
- [ ] Rate limiting enabled
- [ ] Error messages don't leak sensitive info

---

## Performance Optimization

After deployment:

1. **Enable Edge Caching**
   - Add caching headers to product API
   - Cache static product images

2. **Database Indexes**
   - Prisma schema already has indexes
   - Monitor slow queries in Supabase

3. **Image Optimization**
   - Use Next.js Image component
   - Consider CDN for product images

4. **Bundle Size**
   - Check Vercel bundle analyzer
   - Code split large components

---

## Cost Estimates

**Free Tier Limits:**
- Vercel: 100GB bandwidth/month
- Supabase: 500MB database, 2GB bandwidth
- Typesense Cloud: 0.5GB RAM cluster

**Expected Costs (100 stores, 10K products):**
- Vercel: $0-20/month
- Supabase: $0-25/month
- Typesense: $29/month (starter tier)

**Total: ~$50-75/month**

---

## Support & Monitoring

### Set Up Alerts

1. **Vercel Alerts**
   - Deployment failures
   - Error rate spikes

2. **Supabase Alerts**
   - Database CPU > 80%
   - Connection pool exhausted

3. **Custom Webhooks**
   - Failed webhook rate > 5%
   - Products not syncing

### Log Monitoring

- Vercel logs: Real-time request logs
- Supabase logs: Database query logs
- Webhook logs: Check admin dashboard

---

## Troubleshooting

**Deployment fails:**
- Check build logs in Vercel
- Verify package.json scripts
- Ensure Prisma generates client

**Database connection issues:**
- Use DATABASE_URL_POOLED for serverless
- Check Supabase connection limits
- Verify firewall rules

**Webhooks not delivering:**
- Check Shopify webhook dashboard
- Verify HMAC_SECRET matches
- Ensure app URL is HTTPS
- Check webhook handler logs

**Search not working:**
- Verify Typesense connection
- Run initSearch.ts script
- Check collection exists
- Rebuild index if needed

---

**Ready for production? Follow the checklist above! 🚀**

