# 🔍 Verifying Supabase Database Connection

## Current Issue
The database connection test is failing. After resuming a paused Supabase project, it can take 2-5 minutes for the database to be fully available.

## Steps to Verify Connection

### Step 1: Check Supabase Dashboard
1. Go to https://app.supabase.com/
2. Select your project (`pmkmgcorqujxgyeyavgv`)
3. Check the project status - should show "Active" (not "Paused")
4. Wait 2-5 minutes if it just resumed

### Step 2: Get Correct Connection String
1. In Supabase dashboard, go to **Project Settings** → **Database**
2. Scroll to **Connection string** section
3. Make sure you're on the **"URI"** tab (not "JDBC" or others)
4. Copy the connection string (Transaction mode) - it should look like:
   ```
   postgresql://postgres.xxxxx:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres
   ```
   
   OR for direct connection:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.pmkmgcorqujxgyeyavgv.supabase.co:5432/postgres
   ```

### Step 3: Update .env File
Update `/pondeer-next/.env` with the correct connection string:

**Option A: Direct Connection (Port 5432)**
```bash
DATABASE_URL="postgresql://postgres:YOUR-PASSWORD@db.pmkmgcorqujxgyeyavgv.supabase.co:5432/postgres"
```

**Option B: Connection Pooler (Port 6543) - Recommended for migrations**
```bash
DATABASE_URL="postgresql://postgres.xxxxx:YOUR-PASSWORD@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
```

**Note:** Replace `YOUR-PASSWORD` with your actual database password (set when creating the project).

### Step 4: Test Connection
Run our test script:
```bash
cd pondeer-next
npx tsx scripts/test-db-connection.ts
```

### Step 5: Run Migration (Once Connected)
Once the connection test passes:
```bash
cd pondeer-next
npx prisma migrate dev --name add-page-builder
```

## Troubleshooting

### Error: "Can't reach database server"
**Possible causes:**
1. Supabase project is still initializing (wait 2-5 minutes)
2. Project is paused (resume in dashboard)
3. Wrong connection string format
4. Network/firewall blocking connection
5. Password incorrect

**Solutions:**
- Check Supabase dashboard shows "Active" status
- Verify connection string format matches Supabase dashboard exactly
- Try connection pooler URL (port 6543) instead
- Verify password is correct
- Check if you need to whitelist IP addresses (Supabase → Settings → Database → Connection pooling → Allowed IPs)

### Error: "Authentication failed"
- Password in DATABASE_URL is incorrect
- Get fresh connection string from Supabase dashboard

### Error: "Connection timeout"
- Supabase project may still be resuming
- Wait a few more minutes
- Check Supabase status page for any outages

## Quick Test (Once Connected)

After connection works, test if we can create the PageConfig table:

```bash
cd pondeer-next
npx prisma migrate dev --name add-page-builder
```

This will:
1. Create a new migration file
2. Apply it to your database
3. Create the `page_configs` table and `PageType` enum

## Next Steps After Successful Connection

1. ✅ Run migration to create PageConfig table
2. ✅ Generate Prisma client: `npx prisma generate`
3. ✅ Test page builder in browser
4. ✅ Create admin user to test homepage builder
5. ✅ Test all page builder features

---

**Need Help?**
- Check Supabase documentation: https://supabase.com/docs/guides/database
- View connection string: Supabase Dashboard → Settings → Database → Connection string
