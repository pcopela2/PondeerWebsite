# 📋 Page Builder Setup - Step-by-Step Guide

## ✅ Understanding Where to Run Commands

**Two Different Places:**

1. **Supabase SQL Editor** → Database/SQL operations
2. **Terminal/Command Line** → Node.js/npm commands

---

## ✅ Step 1: Restore Database (COMPLETE)

**Where:** Supabase SQL Editor  
**Status:** ✅ Done

You successfully restored the database using `migrations/restore-database.sql`

---

## ✅ Step 2: Install Dependencies (COMPLETE)

**Where:** Terminal/Command Line  
**Status:** ✅ Done

Packages already installed:
- `@dnd-kit/core`
- `@dnd-kit/sortable`
- `@dnd-kit/utilities`
- `react-quill`

---

## 📝 Step 3: Run Page Builder Migration

**Where:** Supabase SQL Editor  
**File:** `migrations/add-page-builder.sql`

### Instructions:
1. Open Supabase SQL Editor: https://app.supabase.com/project/pmkmgcorqujxgyeyavgv/sql/new
2. Open file: `pondeer-next/migrations/add-page-builder.sql`
3. Copy entire contents
4. Paste into SQL Editor
5. Click **Run**

This will create:
- `PageType` enum
- `page_configs` table
- Indexes and constraints

---

## 📝 Step 4: Generate Prisma Client

**Where:** Terminal/Command Line

```bash
cd pondeer-next
npx prisma generate
```

This generates TypeScript types from your Prisma schema.

---

## 📝 Step 5: Verify Database Tables

**Where:** Supabase SQL Editor

Run this query to verify everything was created:

```sql
-- Check if PageType enum exists
SELECT enum_range(NULL::public."PageType");

-- Check if page_configs table exists
SELECT 
  table_name,
  column_name,
  data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'page_configs'
ORDER BY ordinal_position;
```

---

## Next Steps (After Steps 3-5)

The page builder components and API routes should already be implemented. After completing steps 3-5:

1. **Test the page builder** at `/admin/page-builder`
2. **Test store page builder** at `/my-store/page-builder`
3. **View the homepage** to see custom content
4. **Test a store page** at `/store/[storeId]`

---

## Quick Reference

| Step | Where | What |
|------|-------|------|
| Database Restore | SQL Editor | ✅ Complete |
| Install Dependencies | Terminal | ✅ Complete |
| Page Builder Migration | SQL Editor | ⏳ Next |
| Generate Prisma Client | Terminal | ⏳ After migration |
| Test Page Builder | Browser | ⏳ After Prisma generate |

---

**Important:** 
- SQL commands → Supabase SQL Editor
- npm/node commands → Terminal
- Testing → Browser

