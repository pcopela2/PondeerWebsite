-- Create sessions table for JWT authentication
CREATE TABLE IF NOT EXISTS public."sessions" (
  "id" TEXT PRIMARY KEY DEFAULT (gen_random_uuid())::text,
  "user_id" TEXT NOT NULL,
  "token" TEXT UNIQUE NOT NULL,
  "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL,
  "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  CONSTRAINT "sessions_user_id_fkey" 
    FOREIGN KEY ("user_id") REFERENCES public."User"("id") ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS "sessions_user_id_idx" ON public."sessions"("user_id");
CREATE INDEX IF NOT EXISTS "sessions_token_idx" ON public."sessions"("token");
CREATE INDEX IF NOT EXISTS "sessions_expires_at_idx" ON public."sessions"("expires_at");

-- Verify the table was created
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'sessions'
ORDER BY ordinal_position;

