-- Migration to align restored backup with current Prisma schema
-- Run this AFTER restoring the backup file
-- This will help bridge the old schema to the new one

-- Note: The backup uses quoted table names ("User", "Store", etc.)
-- Current Prisma schema uses lowercase (users, stores, etc.)
-- 
-- We have two options:
-- 1. Keep old names and update Prisma schema mapping (easier)
-- 2. Rename tables to match current schema (cleaner, but need to migrate data)

-- Option 1: Create views/aliases to map old to new names
-- (This allows both old and new code to work)

-- Option 2: Rename tables (recommended for clean migration)
-- Uncomment the sections below if you want to rename tables

-- ============================================================================
-- RENAME TABLES TO MATCH CURRENT PRISMA SCHEMA
-- ============================================================================

-- Rename User to users
-- ALTER TABLE IF EXISTS "User" RENAME TO users;

-- Rename Store to stores  
-- ALTER TABLE IF EXISTS "Store" RENAME TO stores;

-- Rename Product to products
-- ALTER TABLE IF EXISTS "Product" RENAME TO products;

-- Rename Order to orders
-- ALTER TABLE IF EXISTS "Order" RENAME TO orders;

-- Rename CartItem to cart_items
-- ALTER TABLE IF EXISTS "CartItem" RENAME TO cart_items;

-- ============================================================================
-- ADD MISSING COLUMNS (if needed to match current Prisma schema)
-- ============================================================================

-- Check what columns exist and add missing ones
-- This depends on what the current Prisma schema expects

-- ============================================================================
-- ADD PAGE BUILDER TABLES (after restore)
-- ============================================================================

-- Run the page builder migration after restoring
-- See: migrations/add-page-builder.sql

-- ============================================================================
-- VERIFY RESTORE
-- ============================================================================

-- Check what tables exist after restore
SELECT 
  table_schema,
  table_name,
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public'
  AND table_name NOT LIKE 'pg_%'
  AND table_name NOT LIKE '_prisma%'
ORDER BY table_name;
