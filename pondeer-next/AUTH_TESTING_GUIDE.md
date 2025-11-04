# 🔐 Authentication Testing Guide

## ✅ What We've Verified

### 1. Database Connection ✅
- ✅ Supabase database is connected and accessible
- ✅ User table exists with correct schema
- ✅ Sessions table exists for session management
- ✅ Admin user exists: `parkerobx@gmail.com`

### 2. Database Schema ✅
The database columns match exactly what Prisma expects:
- ✅ `id` (text, primary key)
- ✅ `email` (text, unique)
- ✅ `password` (text) - stores bcrypt hash
- ✅ `firstName` (text, nullable)
- ✅ `lastName` (text, nullable)
- ✅ `role` (Role enum: USER, STORE_OWNER, STORE_ASSOCIATE, ADMIN)
- ✅ `createdAt` (timestamp)
- ✅ `updatedAt` (timestamp)

### 3. Admin User Details ✅
- **Email:** `parkerobx@gmail.com`
- **Password:** `password123` (plain text)
- **Password Hash:** `$2a$12$fJSWrjdI.vVXMWWDIH6CJuphAnoqbg1g1bImp0zvHP4ZRRfvLNxWu` (bcrypt format)
- **Role:** `ADMIN`
- **First Name:** `parker`
- **Last Name:** `copeland`

### 4. Code Improvements ✅
- ✅ Enhanced error handling in `AuthContext.tsx` - now logs API errors
- ✅ Enhanced error handling in login page - shows specific API error messages
- ✅ Enhanced error handling in register page - shows specific API error messages
- ✅ API routes verified - no syntax errors

---

## 🧪 Testing Steps

### Test 1: Verify Server is Running

1. Check if Next.js server is running on port 3000
2. Open browser console (F12) to see network requests
3. Navigate to: http://localhost:3000/login

### Test 2: Login as Admin

**Steps:**
1. Go to: http://localhost:3000/login
2. Enter email: `parkerobx@gmail.com`
3. Enter password: `password123`
4. Click "Sign In"

**Expected Results:**
- ✅ No error messages in browser console
- ✅ Redirects to `/shop` or home page
- ✅ User is logged in (check if admin menu appears)
- ✅ Can access: http://localhost:3000/admin

**If Login Fails:**
1. Open browser DevTools (F12)
2. Go to "Network" tab
3. Click "Sign In" again
4. Find the request to `/api/auth/login`
5. Check:
   - **Status Code:** Should be 200 (success) or 401 (unauthorized)
   - **Response:** Click on the request → "Response" tab
   - Look for error messages

**Common Issues:**
- **401 Unauthorized:** Password doesn't match (check password hash)
- **500 Server Error:** Database connection issue (check server logs)
- **Network Error:** Server not running or wrong URL

### Test 3: Test Registration

**Steps:**
1. Go to: http://localhost:3000/register
2. Select "Shop Products" (USER role) or "Sell Products" (STORE_OWNER role)
3. Fill in form:
   - First Name: `Test`
   - Last Name: `User`
   - Email: `testuser@example.com` (use a NEW email)
   - Password: `password123`
   - Confirm Password: `password123`
4. Click "Create Account"

**Expected Results:**
- ✅ Account created successfully
- ✅ Redirects to `/shop`
- ✅ User is logged in
- ✅ Can access profile page

**If Registration Fails:**
1. Check browser console for errors
2. Check Network tab in DevTools
3. Look at the `/api/auth/register` request response
4. Common errors:
   - **409 Conflict:** Email already exists
   - **400 Bad Request:** Missing fields or validation failed
   - **500 Server Error:** Database connection issue

### Test 4: Verify Database Changes

After successful registration:
1. User should appear in database
2. Password should be hashed (bcrypt format)
3. Session should be created

You can verify this using Supabase dashboard or SQL queries.

---

## 🔍 Debugging Tips

### Check Server Logs

When you run `npm run dev`, watch the terminal for:
- Database connection errors
- Prisma query errors
- API route errors

### Check Browser Console

1. Open DevTools (F12)
2. Go to "Console" tab
3. Look for:
   - JavaScript errors
   - Network errors
   - API response errors

### Check Network Requests

1. Open DevTools (F12)
2. Go to "Network" tab
3. Filter by "Fetch/XHR"
4. Look for `/api/auth/login` or `/api/auth/register`
5. Click on the request to see:
   - **Request:** What data was sent
   - **Response:** What the server returned
   - **Headers:** Request/response headers

### Common Error Messages

| Error | Meaning | Solution |
|-------|---------|----------|
| "Invalid email or password" | Credentials don't match | Verify password is correct |
| "Email already exists" | User with email already registered | Use different email or login instead |
| "Failed to connect to server" | Network error or server down | Check if server is running |
| "Login failed. Please try again." | Server error (check logs) | Check server terminal for details |
| "Registration failed" | Server error (check logs) | Check server terminal for details |

---

## 📝 Next Steps After Testing

Once login and registration work:

1. ✅ Test admin dashboard access
2. ✅ Test page builder functionality
3. ✅ Test store owner features
4. ✅ Test product management
5. ✅ Test cart and checkout flow

---

## 🆘 If Tests Fail

### Database Connection Issue

**Symptoms:**
- 500 errors in API responses
- "Connection timeout" in server logs
- "Can't reach database server" error

**Solutions:**
1. Verify `.env` file has correct `DATABASE_URL`
2. Check Supabase project is active (not paused)
3. Verify connection string uses correct pooler URL
4. Try restarting the server

### Password Verification Issue

**Symptoms:**
- Login returns 401 even with correct password
- "Invalid email or password" error

**Solutions:**
1. Verify password hash in database matches bcrypt format
2. Test password verification manually (can create test script)
3. Check if password was hashed correctly when created

### Cookie/Session Issue

**Symptoms:**
- Login succeeds but user not logged in
- Redirects back to login page
- Session not persisting

**Solutions:**
1. Check browser allows cookies
2. Verify cookie settings in `lib/auth.ts`
3. Check `httpOnly` and `sameSite` settings
4. Test in incognito mode (to rule out cookie issues)

