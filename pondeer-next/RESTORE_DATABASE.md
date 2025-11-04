# 🔄 Restore Database from Backup

## Overview
We need to restore your old database backup to Supabase, then apply the page builder migration.

## ✅ Option 1: Restore via Supabase Dashboard (Recommended - USE THIS!)

### Step 1: Access Supabase SQL Editor
1. Go to: https://app.supabase.com/project/pmkmgcorqujxgyeyavgv/sql/new
2. Click **SQL Editor** in the left sidebar (if not already there)
3. Click **New query** (or you should see an empty editor)

### Step 2: Use the Cleaned Restore Script
**IMPORTANT:** The original backup file contains `psql` commands (`\connect`, etc.) that don't work in Supabase SQL Editor.

✅ **Use the cleaned script instead:**
```
pondeer-next/migrations/restore-database.sql
```

### Step 3: Run the Restore
1. Open: `pondeer-next/migrations/restore-database.sql`
2. Copy the **entire contents** (Ctrl+A, Ctrl+C)
3. Paste into Supabase SQL Editor
4. Click **Run** (or press Ctrl+Enter)

### Step 4: Verify Success
The script will:
- ✅ Create types (`OrderStatus`, `Role`) if they don't exist
- ✅ Create tables (`User`, `Store`, `Product`, etc.) if they don't exist
- ✅ Set up foreign key relationships
- ✅ Restore your user account data
- ✅ Show verification query results at the end

**Expected Errors (Safe to Ignore):**
- "type already exists" - Types may already exist (the script handles this)
- "relation already exists" - Some tables may already exist (script uses `IF NOT EXISTS`)

---

## Option 2: Restore via psql Command Line

If you have `psql` installed and the correct connection string:

```bash
# Get your connection string from Supabase Dashboard:
# Settings → Database → Connection string → URI

# Restore the backup
psql "postgresql://postgres:[PASSWORD]@db.pmkmgcorqujxgyeyavgv.supabase.co:5432/postgres" < "/Users/parkercopeland/Downloads/db_cluster-21-06-2025@20-26-08.backup"
```

---

## Option 3: Selective Restore (Safer)

Instead of restoring everything, we can:

1. **Check what tables exist in backup:**
   ```sql
   -- In backup file, look for CREATE TABLE statements
   -- You'll see tables like: User, Store, Product, Order, etc.
   ```

2. **Restore only application tables** (not Supabase system tables)

3. **Review and adjust** table structures to match current Prisma schema

---

## After Restore: Next Steps

1. **Verify Tables Exist:**
   - Check Supabase Table Editor
   - Verify old tables are restored (User, Store, Product, etc.)

2. **Run Page Builder Migration:**
   - After restore, run: `migrations/add-page-builder.sql`

3. **Generate Prisma Client:**
   ```bash
   cd pondeer-next
   npx prisma generate
   ```

4. **Update Schema if Needed:**
   - If old schema doesn't match current Prisma schema
   - We may need to create migration to align them

---

## What's in the Backup?

From the backup file, I can see it contains:

**Supabase System Tables:**
- `auth.*` tables (users, sessions, etc.)
- `storage.*` tables
- `realtime.*` tables

**Application Tables (Old Schema):**
- `User` - User accounts
- `Store` - Store information  
- `Product` - Products
- `Order` - Orders
- `CartItem` - Cart items
- `StoreUser` - Store employees

**Note:** These table names don't match the current Prisma schema exactly (current uses lowercase like `users`, `stores`, etc.). We may need to handle this.

---

## Quick Check: What Do You Want to Keep?

Before restoring, decide:
1. **Do you need the old data?** (users, products, orders)
2. **Or just the structure?** (table schemas)
3. **Or both?**

If you only need structure, we could:
- Read the backup CREATE TABLE statements
- Create a migration that matches current Prisma schema
- Skip the actual data restore

---

**Which option would you like to proceed with?**
