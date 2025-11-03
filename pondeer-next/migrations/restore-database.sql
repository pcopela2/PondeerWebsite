-- =============================================================================
-- DATABASE RESTORE SCRIPT FOR SUPABASE SQL EDITOR
-- =============================================================================
-- This script restores application tables from the backup
-- It has been cleaned to work in Supabase SQL Editor (removed psql commands)
-- 
-- Instructions:
-- 1. Open Supabase SQL Editor: https://app.supabase.com/project/pmkmgcorqujxgyeyavgv/sql/new
-- 2. Copy and paste this entire script
-- 3. Click "Run"
-- 4. Ignore any "already exists" errors for types/tables that may already exist
-- =============================================================================

-- =============================================================================
-- CREATE ENUMS (if they don't exist)
-- =============================================================================

-- Create OrderStatus enum (if not exists)
DO $$ BEGIN
    CREATE TYPE public."OrderStatus" AS ENUM (
        'PENDING',
        'PROCESSING',
        'COMPLETED',
        'FAILED',
        'RETURNED'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create Role enum (if not exists)
DO $$ BEGIN
    CREATE TYPE public."Role" AS ENUM (
        'USER',
        'STORE_OWNER',
        'STORE_ASSOCIATE',
        'ADMIN'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- =============================================================================
-- CREATE TABLES (if they don't exist)
-- =============================================================================

-- Create User table
CREATE TABLE IF NOT EXISTS public."User" (
    id text DEFAULT (gen_random_uuid())::text NOT NULL,
    email text NOT NULL,
    password text NOT NULL,
    "firstName" text,
    "lastName" text,
    role public."Role" DEFAULT 'USER'::public."Role" NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY (id),
    CONSTRAINT "User_email_key" UNIQUE (email)
);

-- Create Store table
CREATE TABLE IF NOT EXISTS public."Store" (
    id text DEFAULT (gen_random_uuid())::text NOT NULL,
    name text NOT NULL,
    "shopifyDomain" text,
    "stripeAccountId" text,
    location text NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "Store_pkey" PRIMARY KEY (id),
    CONSTRAINT "Store_shopifyDomain_key" UNIQUE ("shopifyDomain"),
    CONSTRAINT "Store_stripeAccountId_key" UNIQUE ("stripeAccountId")
);

-- Create Product table
CREATE TABLE IF NOT EXISTS public."Product" (
    id text DEFAULT (gen_random_uuid())::text NOT NULL,
    title text NOT NULL,
    description text,
    image text NOT NULL,
    price double precision NOT NULL,
    "storeId" text NOT NULL,
    "shopifyId" text,
    "isVisible" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "Product_pkey" PRIMARY KEY (id),
    CONSTRAINT "Product_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES public."Store"(id) ON DELETE CASCADE
);

-- Create Order table
CREATE TABLE IF NOT EXISTS public."Order" (
    id text DEFAULT (gen_random_uuid())::text NOT NULL,
    "userId" text NOT NULL,
    total double precision NOT NULL,
    status public."OrderStatus" NOT NULL,
    "splitMetadata" jsonb NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "Order_pkey" PRIMARY KEY (id),
    CONSTRAINT "Order_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON DELETE CASCADE
);

-- Create CartItem table
CREATE TABLE IF NOT EXISTS public."CartItem" (
    id text DEFAULT (gen_random_uuid())::text NOT NULL,
    "sessionId" text NOT NULL,
    "productId" text NOT NULL,
    quantity integer NOT NULL,
    "orderId" text,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "CartItem_pkey" PRIMARY KEY (id),
    CONSTRAINT "CartItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES public."Product"(id) ON DELETE CASCADE,
    CONSTRAINT "CartItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES public."Order"(id) ON DELETE SET NULL
);

-- Create StoreUser table
CREATE TABLE IF NOT EXISTS public."StoreUser" (
    id text DEFAULT (gen_random_uuid())::text NOT NULL,
    "userId" text NOT NULL,
    "storeId" text NOT NULL,
    role public."Role" DEFAULT 'STORE_ASSOCIATE'::public."Role" NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "StoreUser_pkey" PRIMARY KEY (id),
    CONSTRAINT "StoreUser_userId_storeId_unique" UNIQUE ("userId", "storeId"),
    CONSTRAINT "StoreUser_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON DELETE CASCADE,
    CONSTRAINT "StoreUser_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES public."Store"(id) ON DELETE CASCADE
);

-- =============================================================================
-- CREATE INDEXES
-- =============================================================================

CREATE INDEX IF NOT EXISTS "Product_shopifyId_idx" ON public."Product"("shopifyId");

-- =============================================================================
-- RESTORE DATA
-- =============================================================================

-- Restore User data (if not exists)
INSERT INTO public."User" (id, email, password, "firstName", "lastName", role, "createdAt", "updatedAt")
VALUES (
    'cmak47ylm0000w5spohwmcv3h',
    'parkerobx@gmail.com',
    '$2b$12$OzVPRVFWy9VWKOIdtp6a1OFFXciTWe99T.1bLt8WkKUSrbtpHkkgC',
    'parker',
    'copeland',
    'USER'::public."Role",
    '2025-05-11 20:37:26.89+00',
    '2025-05-11 20:37:26.89+00'
)
ON CONFLICT (id) DO NOTHING;

-- Note: Other tables (Store, Product, Order, CartItem, StoreUser) appear to be empty in backup
-- If you have data for these tables, add INSERT statements here

-- =============================================================================
-- VERIFY RESTORATION
-- =============================================================================

-- Check what tables were created
SELECT 
    table_schema,
    table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('User', 'Store', 'Product', 'Order', 'CartItem', 'StoreUser')
ORDER BY table_name;

-- =============================================================================
-- NEXT STEPS
-- =============================================================================
-- After running this script:
-- 1. Verify tables exist in Supabase Table Editor
-- 2. If you need to restore data, use INSERT statements based on your backup
-- 3. Run the page builder migration: migrations/add-page-builder.sql
-- 4. Generate Prisma client: npx prisma generate
