# 🚀 How to Run the Page Builder Migration

Since the Prisma connection isn't working yet, you can run the migration directly in Supabase SQL Editor.

## Option 1: Run SQL in Supabase Dashboard (Recommended)

1. **Open Supabase SQL Editor**
   - Go to https://app.supabase.com/project/pmkmgcorqujxgyeyavgv
   - Click on **SQL Editor** in the left sidebar
   - Click **New query**

2. **Copy and Run the Migration**
   - Open the file: `pondeer-next/migrations/add-page-builder.sql`
   - Copy the entire SQL script
   - Paste it into the Supabase SQL Editor
   - Click **Run** or press `Ctrl/Cmd + Enter`

3. **Verify Success**
   - You should see a success message
   - The query should show the table structure at the end
   - Check that `page_configs` table exists in the Table Editor

## Option 2: Fix Prisma Connection and Use Prisma Migrate

If you want to use Prisma migrations (recommended for future migrations):

1. **Get Correct Connection String from Supabase**
   - Go to Supabase Dashboard → **Settings** → **Database**
   - Scroll to **Connection string** section
   - Click on **URI** tab
   - Copy the connection string (should look like):
     ```
     postgresql://postgres.[REF]:[PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true
     ```
   - OR for direct connection (port 5432):
     ```
     postgresql://postgres:[PASSWORD]@db.pmkmgcorqujxgyeyavgv.supabase.co:5432/postgres
     ```

2. **Update .env File**
   - Open `pondeer-next/.env`
   - Update `DATABASE_URL` with the correct connection string from Supabase
   - Make sure the password is correct

3. **Run Prisma Migration**
   ```bash
   cd pondeer-next
   npx prisma migrate dev --name add-page-builder
   ```

4. **Generate Prisma Client**
   ```bash
   npx prisma generate
   ```

## Option 3: Use Supabase Migration Tool (If Available)

If your Supabase project supports migrations:
- Go to Database → Migrations
- Create new migration
- Paste the SQL from `migrations/add-page-builder.sql`

## After Migration is Complete

Once the `page_configs` table is created:

1. **Generate Prisma Client** (if using Prisma)
   ```bash
   cd pondeer-next
   npx prisma generate
   ```

2. **Verify Table Exists**
   - Go to Supabase → Table Editor
   - You should see `page_configs` table
   - Check that it has the correct columns

3. **Test the Page Builder**
   - Start dev server: `npm run dev`
   - Navigate to `/admin/page-builder` (as admin)
   - Or `/my-store/page-builder` (as merchant)
   - Try adding sections and saving

## Troubleshooting

### "Relation already exists"
- The table might already exist
- Check Table Editor in Supabase to see if `page_configs` exists
- If it exists but migration failed, you can skip creating it

### "Type PageType already exists"
- The enum might already exist
- The script uses `CREATE TYPE IF NOT EXISTS` but some versions require different syntax
- If it fails, try: `DROP TYPE IF EXISTS "PageType" CASCADE;` first, then recreate

### Foreign Key Constraint Fails
- Make sure the `stores` table exists first
- Check that `store_id` values (if any) reference valid stores

---

**Once the migration is complete, we can test the page builder!** 🎨
