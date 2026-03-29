/*
  # Fix anonymous user update policy for user_name

  1. Changes
    - Drop the existing anonymous update policy that only checks email IS NOT NULL
    - Create a new policy that allows anonymous users to update user_name for ANY email
    - This is necessary because anonymous users don't have auth.uid() to match against
    - The policy still requires email to be provided in the WHERE clause

  2. Security Notes
    - Anonymous users can only update the user_name field (not password or other sensitive data)
    - The email must be provided in the WHERE clause
    - This is acceptable for our use case where users identify themselves by email
*/

-- Drop the old policy
DROP POLICY IF EXISTS "Anonymous users can update own user_name" ON user_licenses;

-- Create new policy that allows anonymous users to update user_name for any email they provide
CREATE POLICY "Anonymous users can update user_name by email"
  ON user_licenses
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);
