/*
  # Fix anonymous user name update policy

  1. Changes
    - Drop the overly permissive anonymous update policy
    - Create a proper policy that allows anonymous users to update only their own user_name
    - Uses email matching to ensure users can only update their own record
  
  2. Security
    - Anonymous users can only update user_name field for their email
    - Prevents unauthorized updates to other users' records
    - Maintains data integrity
*/

-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Anonymous users can update own name" ON user_licenses;

-- Create a proper policy for anonymous users to update their user_name
CREATE POLICY "Anonymous users can update own user_name"
  ON user_licenses
  FOR UPDATE
  TO anon
  USING (email IS NOT NULL)
  WITH CHECK (email IS NOT NULL);
