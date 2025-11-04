# 🔍 How to Find Your Supabase Connection String

## You're in the right place, just need to scroll!

You're currently looking at the "Connection pooling configuration" section, but you need to find the **"Connection string"** section.

## Steps:

### 1. Stay on the Database Settings Page
You're already at: https://app.supabase.com/project/pmkmgcorqujxgyeyavgv/settings/database

### 2. Scroll DOWN on that page

Look for a section that says **"Connection string"** (not "Connection pooling configuration")

It should have tabs or options like:
- **URI** (or **Session mode**)
- **Transaction mode** 
- **Session pooling**

### 3. What to Copy

You'll see something that looks like this:

```
postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-us-west-1.pooler.supabase.com:6543/postgres
```

Or for direct connection:
```
postgresql://postgres:[YOUR-PASSWORD]@db.pmkmgcorqujxgyeyavgv.supabase.co:5432/postgres
```

### 4. If You Still Can't Find It

Try these alternative locations:

**Option A: Project Settings → API**
1. Click **Settings** (gear icon) in sidebar
2. Click **API** (not Database)
3. Scroll to **Project URL** section
4. Look for Database connection strings

**Option B: Try the Direct Connection**

If you can't find the pooler URL, we can try using the direct connection with better settings:

```bash
DATABASE_URL="postgresql://postgres:2Becooll!!!@db.pmkmgcorqujxgyeyavgv.supabase.co:5432/postgres?sslmode=require&connect_timeout=10&application_name=pondeer"
```

---

## Quick Test - Let's Try the Direct Connection First

Since finding the pooler URL is taking time, let's update your `.env` with an improved direct connection string and test if it works:

1. Open `pondeer-next/.env`
2. Replace the `DATABASE_URL` line with:

```
DATABASE_URL="postgresql://postgres:2Becooll!!!@db.pmkmgcorqujxgyeyavgv.supabase.co:5432/postgres?sslmode=require&connect_timeout=15&pool_timeout=15"
```

3. Restart the server:
```bash
pkill -f "next dev"
cd pondeer-next
PORT=3000 npm run dev
```

4. Try logging in at http://localhost:3000/login

---

## Alternative: Use Supabase Client Directly

If the Postgres connection continues to have issues, we can switch to using Supabase's REST API client which is more reliable for serverless environments.

Let me know if you:
1. Found the connection string section
2. Or if you want to try the direct connection with better parameters
3. Or if you want to switch to Supabase client library instead
