# 🎉 READY TO TEST - Complete Setup Guide

## ✅ What's Been Fixed

### 1. Database Connection
- **Fixed:** Direct connection string (special characters don't need URL encoding)
- **Connection:** `postgresql://postgres:2Becooll!!!@db.pmkmgcorqujxgyeyavgv.supabase.co:5432/postgres`

### 2. Authentication
- ✅ Login/register routes use correct `password` field
- ✅ User exists: `parkerobx@gmail.com` / `password123` (ADMIN role)
- ✅ Sessions table created

### 3. Registration Page - NOW WITH FULL FEATURES! 🎨
- ✅ **Role Selection:** Choose between Customer or Store Owner
- ✅ **Store Owner Fields:** Store name and description
- ✅ **Password Confirmation:** Matches password field
- ✅ **Beautiful UI:** Card-based selection with icons
- ✅ **Validation:** All fields validated before submission

---

## 🚀 Start Testing

### Step 1: Start the Server

**Run these commands in your terminal:**

```bash
# Go to project
cd "/Users/parkercopeland/Downloads/pondeer (2)/pondeer-next"

# Kill any running instances
pkill -f "next dev"

# Clear cache
rm -rf .next

# Start server
PORT=3000 npm run dev
```

**Wait for:** "Ready in [time]" message

---

## 🧪 Test Scenarios

### Test 1: Login as Admin

1. Go to: http://localhost:3000/login
2. **Email:** `parkerobx@gmail.com`
3. **Password:** `password123`
4. **Expected:** Redirects to /shop, you're logged in as ADMIN

**After login, you can access:**
- Admin Dashboard: http://localhost:3000/admin
- **Page Builder**: http://localhost:3000/admin/page-builder ← Your new feature!

---

### Test 2: Register as Customer

1. Go to: http://localhost:3000/register
2. **Click:** "Shop Products" card (left option)
3. **Fill in:**
   - First Name: Test
   - Last Name: Customer
   - Email: customer@test.com
   - Password: password123
   - Confirm Password: password123
4. **Click:** "Create Account"
5. **Expected:** Account created, redirected to /shop

---

### Test 3: Register as Store Owner ⭐

1. Go to: http://localhost:3000/register
2. **Click:** "Sell Products" card (right option with store icon)
3. **Fill in:**
   - First Name: Store
   - Last Name: Owner
   - Email: storeowner@test.com
   - Password: password123
   - Confirm Password: password123
   - **Store Name:** My Awesome Store (REQUIRED)
   - Store Description: "We sell great products!" (optional)
4. **Click:** "Create Store Account"
5. **Expected:** Account created, redirected to /my-store with welcome message

---

### Test 4: Page Builder (Admin Only)

**Prerequisites:** Logged in as admin (parkerobx@gmail.com)

1. Go to: http://localhost:3000/admin/page-builder
2. **Test Features:**
   - Add sections from left sidebar
   - Drag sections to reorder
   - Click section to edit properties in right sidebar
   - Click "Save Draft"
   - Click "Publish"
   - Toggle "Preview" mode

**Available Section Types:**
- Hero Banner
- Product Grid
- Product Carousel
- Text Block
- Image Gallery
- Category Showcase
- Testimonials
- Call to Action

---

## 🎨 What the New Registration UI Looks Like

### Customer Option
```
┌─────────────────────────┐
│   👤 User Icon          │
│   Shop Products         │
│   Browse and buy from   │
│   local stores          │
└─────────────────────────┘
```

### Store Owner Option
```
┌─────────────────────────┐
│   🏪 Store Icon         │
│   Sell Products         │
│   Connect your store    │
│   and start selling     │
└─────────────────────────┘
```

When you select Store Owner, additional fields appear:
- Store Name (required)
- Store Description (optional)
- Informational note about Shopify integration

---

## 🔍 How to Verify Everything Works

### Check 1: Database Connection
```bash
# In your terminal
cd pondeer-next
node -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.user.count().then(count => console.log('Users:', count));"
```

**Expected:** "Users: 1" (or more after registrations)

### Check 2: Login API
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"parkerobx@gmail.com","password":"password123"}' | jq .
```

**Expected:** `"success": true`

### Check 3: Register API
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","role":"USER"}' | jq .
```

**Expected:** `"success": true` (or email exists error if already registered)

---

## 📊 Features Breakdown

### ✅ Authentication System
- Login with email/password
- Register with role selection
- JWT-based sessions
- Password hashing (bcrypt)
- Role-based access control (USER, STORE_OWNER, ADMIN)

### ✅ Page Builder System
- 8 section types
- Drag-and-drop reordering
- Real-time preview
- Save as draft or publish
- Product selection modal
- Admin homepage builder
- Store owner page builder

### ✅ UI Components
- Beautiful registration form with role selection
- Responsive design
- Loading states
- Error handling
- Success messages
- Icon-based selection cards

---

## 🐛 Troubleshooting

### Issue: Login Still Fails

**Symptoms:** "Login failed" error

**Solutions:**
1. Check server is running on port 3000
2. Verify .env has correct DATABASE_URL
3. Check server logs for specific error
4. Try: `rm -rf .next && npm run dev`

### Issue: Can't Register

**Symptoms:** Registration fails or hangs

**Check:**
1. Email might already exist - try different email
2. Password must be 8+ characters
3. Passwords must match
4. Store name required if Store Owner selected

### Issue: Page Builder Not Loading

**Check:**
1. Are you logged in as ADMIN?
2. Is user role correct in database?
3. Check browser console for errors (F12)

---

## 🎯 Next Steps After Testing

Once login/register works:

1. **Create test data:**
   - Register store owners
   - Add some test products (via Shopify later)

2. **Test page builder:**
   - Customize homepage as admin
   - Customize store page as store owner
   - Verify published pages display correctly

3. **Test workflows:**
   - Customer browsing → cart → checkout
   - Store owner managing products
   - Admin managing platform

---

## 📝 Test Credentials Summary

| Role | Email | Password | Can Access |
|------|-------|----------|------------|
| Admin | parkerobx@gmail.com | password123 | Everything + Page Builder |
| Customer | (register new) | password123 | Shopping, Cart, Orders |
| Store Owner | (register new) | password123 | Store Dashboard, Store Page Builder |

---

## ✨ The Registration Flow Now Has:

1. **Visual role selection** with icons and descriptions
2. **Password confirmation** field
3. **Conditional store fields** that appear when Store Owner is selected
4. **Better validation** with clear error messages
5. **Responsive design** that looks great on all devices
6. **Proper role assignment** in the database
7. **Smart redirects** based on account type

---

**Ready to test!** 🚀

Start the server and try logging in, then test the new registration flow. Everything should now work as expected!

