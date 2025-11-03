-- Migration: Add Page Builder System
-- Run this in Supabase SQL Editor: https://app.supabase.com/project/[your-project]/sql/new

-- Step 1: Create PageType enum
CREATE TYPE "PageType" AS ENUM ('HOME', 'STORE_PAGE');

-- Step 2: Create page_configs table
CREATE TABLE IF NOT EXISTS "page_configs" (
  "id" TEXT NOT NULL,
  "page_type" "PageType" NOT NULL,
  "store_id" TEXT,
  "title" TEXT NOT NULL DEFAULT 'Untitled Page',
  "slug" TEXT,
  "is_published" BOOLEAN NOT NULL DEFAULT false,
  "config" JSONB NOT NULL DEFAULT '{"sections": [], "settings": {}}'::jsonb,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "page_configs_pkey" PRIMARY KEY ("id")
);

-- Step 3: Create unique constraint on pageType and storeId
-- This ensures one config per store and one for homepage
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'page_configs_page_type_store_id_key'
  ) THEN
    ALTER TABLE "page_configs" 
    ADD CONSTRAINT "page_configs_page_type_store_id_key" 
    UNIQUE ("page_type", "store_id");
  END IF;
END $$;

-- Step 4: Create indexes for performance
CREATE INDEX IF NOT EXISTS "page_configs_store_id_idx" ON "page_configs"("store_id");
CREATE INDEX IF NOT EXISTS "page_configs_page_type_idx" ON "page_configs"("page_type");

-- Step 5: Add foreign key constraint to stores table (if stores table exists)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'stores'
  ) THEN
    -- Check if constraint doesn't already exist
    IF NOT EXISTS (
      SELECT 1 FROM pg_constraint 
      WHERE conname = 'page_configs_store_id_fkey'
    ) THEN
      ALTER TABLE "page_configs" 
      ADD CONSTRAINT "page_configs_store_id_fkey" 
      FOREIGN KEY ("store_id") REFERENCES "stores"("id") 
      ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
  END IF;
END $$;

-- Step 6: Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Step 7: Create trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_page_configs_updated_at ON "page_configs";
CREATE TRIGGER update_page_configs_updated_at
    BEFORE UPDATE ON "page_configs"
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Verify the table was created
SELECT 
  table_name, 
  column_name, 
  data_type,
  is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'page_configs'
ORDER BY ordinal_position;
