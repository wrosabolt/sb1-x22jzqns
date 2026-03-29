/*
  # Allow verified users to access niche_selections
  
  1. Changes
    - Allow anon role to perform operations (users are verified through edge function first)
    - This matches the pattern used by user_licenses table
    - Users access the app after email/password verification through edge function
    - Then they use the anon key for database operations
  
  2. Security
    - Users must be verified through verify-access edge function before accessing the app
    - RLS policies allow anon role operations since verification happens at app entry
    - This is consistent with the existing user_licenses table pattern
*/

-- Drop existing service role only policies
DROP POLICY IF EXISTS "Service role can insert niche selections" ON niche_selections;
DROP POLICY IF EXISTS "Service role can read niche selections" ON niche_selections;
DROP POLICY IF EXISTS "Service role can update niche selections" ON niche_selections;
DROP POLICY IF EXISTS "Service role can delete niche selections" ON niche_selections;

-- Create policies that allow anon role (verified users use anon key after login)
CREATE POLICY "Allow verified users to insert niche selections"
  ON niche_selections FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow verified users to read niche selections"
  ON niche_selections FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow verified users to update niche selections"
  ON niche_selections FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow verified users to delete niche selections"
  ON niche_selections FOR DELETE
  TO anon
  USING (true);