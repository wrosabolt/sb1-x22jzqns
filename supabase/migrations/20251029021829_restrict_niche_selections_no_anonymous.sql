/*
  # Restrict niche_selections - No anonymous users allowed
  
  1. Changes
    - Remove anon role from all policies
    - Only allow operations through service role or edge functions
    - Remove overly permissive policies that allowed anyone to access data
  
  2. Security
    - No anonymous access allowed
    - Access only through backend edge functions with proper verification
    - RLS policies restrict access appropriately
*/

-- Drop existing overly permissive policies
DROP POLICY IF EXISTS "Anyone can insert niche selections" ON niche_selections;
DROP POLICY IF EXISTS "Anyone can read niche selections" ON niche_selections;
DROP POLICY IF EXISTS "Anyone can update niche selections" ON niche_selections;
DROP POLICY IF EXISTS "Anyone can delete niche selections" ON niche_selections;

-- Create restrictive policies that only allow service role access
-- This means operations must go through edge functions with proper email verification
CREATE POLICY "Service role can insert niche selections"
  ON niche_selections FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role can read niche selections"
  ON niche_selections FOR SELECT
  TO service_role
  USING (true);

CREATE POLICY "Service role can update niche selections"
  ON niche_selections FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can delete niche selections"
  ON niche_selections FOR DELETE
  TO service_role
  USING (true);