# 🧪 Pondeer Testing Guide

## Current Status

✅ Database restored from backup  
✅ Page builder tables created  
✅ Prisma schema updated to match database  
✅ Sessions table created  
✅ JWT_SECRET configured  
✅ Test user configured as ADMIN  
✅ Dev server running on http://localhost:3002

---

## Test Credentials

**Email:** `parkerobx@gmail.com`  
**Password:** `password123`  
**Role:** `ADMIN`

---

## What Has Been Set Up

### 1. Database Schema
- ✅ User, Store, Product, Order, CartItem, StoreUser tables
- ✅ Sessions table for authentication
- ✅ PageConfig table for page builder
- ✅ PageType and Role enums

### 2. Environment Configuration
- ✅ DATABASE_URL configured
- ✅ JWT_SECRET generated and configured

### 3. Application Features
- ✅ Homepage with PageRenderer
- ✅ Shop page
- ✅ Authentication system (login/logout)
- ✅ Page builder components (not yet tested)
- ✅ Admin dashboard
- ✅ Store owner dashboard

---

## Testing Checklist

### Phase 1: Basic Authentication (IN PROGRESS)
- [ ] Test login at http://localhost:3002/login
- [ ] Verify admin dashboard access at http://localhost:3002/admin
- [ ] Test logout functionality

### Phase 2: Page Builder - Admin
- [ ] Access admin page builder at http://localhost:3002/admin/page-builder
- [ ] Test drag-and-drop section reordering
- [ ] Test adding different section types
- [ ] Test section settings editor
- [ ] Test save as draft
- [ ] Test publish
- [ ] Verify homepage renders custom page config

### Phase 3: Page Builder - Store Owner
- [ ] Create a test store
- [ ] Access store page builder at http://localhost:3002/my-store/page-builder
- [ ] Test store page customization
- [ ] Verify store page renders at http://localhost:3002/store/[storeId]
- [ ] Test default product grid fallback

### Phase 4: Product Management
- [ ] Test Shopify OAuth flow
- [ ] Test product sync from Shopify
- [ ] Verify products appear in shop page
- [ ] Test product search functionality

### Phase 5: E-commerce Flow
- [ ] Browse products
- [ ] Add products to cart
- [ ] Test checkout process
- [ ] Verify order creation
- [ ] Check order history

---

## Known Issues

1. **Server needs restart** - JWT_SECRET was just added, server needs to be restarted
2. **No products yet** - Need to connect Shopify store or add test products
3. **Typesense not configured** - Search functionality will fallback to database queries

---

## Next Steps

1. **Restart dev server** to load new JWT_SECRET
2. **Test login** with credentials above
3. **Access admin dashboard** and page builder
4. **Create test store and products** for full testing
5. **Configure Shopify integration** for product sync (optional for now)

---

## Quick Commands

```bash
# Restart dev server
cd pondeer-next
npm run dev

# Access key pages
# Homepage: http://localhost:3002/
# Login: http://localhost:3002/login
# Admin Dashboard: http://localhost:3002/admin
# Admin Page Builder: http://localhost:3002/admin/page-builder
# Shop: http://localhost:3002/shop
```

---

## Database Quick Reference

**Tables:**
- `User` - User accounts
- `Store` - Store information
- `Product` - Products from stores
- `Order` - Customer orders
- `CartItem` - Shopping cart items
- `StoreUser` - Store employees/owners
- `sessions` - Active user sessions
- `page_configs` - Page builder configurations

**Current Data:**
- 1 Admin user (parkerobx@gmail.com)
- 0 Stores
- 0 Products
- 0 Orders

---

## Troubleshooting

**Login fails:**
- Verify JWT_SECRET is in .env
- Restart dev server after adding environment variables
- Check database connection
- Verify user exists with correct password hash

**Page builder not loading:**
- Check browser console for errors
- Verify PageConfig table exists
- Check API routes are accessible

**Products not appearing:**
- No products in database yet
- Need to either:
  - Connect Shopify store and sync
  - Or manually insert test products via SQL

---

**Last Updated:** $(date)

