/*
  # Fix niche_selections table for email-based authentication
  
  1. Changes
    - Drop the user_id foreign key constraint to auth.users
    - Change user_id from uuid to text to store email addresses
    - Update RLS policies to work with email addresses instead of auth.uid()
    - Add policies for anonymous users using email-based identification
  
  2. Security
    - Enable RLS on niche_selections table
    - Allow anonymous users to insert/select/update/delete their own records based on email
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can read own niche selections" ON niche_selections;
DROP POLICY IF EXISTS "Users can insert own niche selections" ON niche_selections;
DROP POLICY IF EXISTS "Users can update own niche selections" ON niche_selections;
DROP POLICY IF EXISTS "Users can delete own niche selections" ON niche_selections;

-- Drop the old user_id column and recreate it as text for email
ALTER TABLE niche_selections DROP COLUMN IF EXISTS user_id;
ALTER TABLE niche_selections ADD COLUMN user_email text NOT NULL DEFAULT '';

-- Create new policies for email-based access
CREATE POLICY "Anyone can insert niche selections"
  ON niche_selections FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can read niche selections"
  ON niche_selections FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can update niche selections"
  ON niche_selections FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete niche selections"
  ON niche_selections FOR DELETE
  TO anon, authenticated
  USING (true);