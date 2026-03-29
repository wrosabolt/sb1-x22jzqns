/*
  # Fix Anonymous User SELECT Policy Conflict

  1. Problem
    - Anonymous users can't update user_licenses because the authenticated SELECT policy
      tries to access auth.users table, which anonymous users don't have permission to access
    - Even though UPDATE policy allows anonymous updates, SELECT policies are also evaluated

  2. Solution
    - Drop the problematic authenticated SELECT policy
    - Create a new policy that only applies to authenticated users and doesn't block anonymous operations
    - Keep the anonymous SELECT policy for anonymous users

  3. Changes
    - Drop: "Users can view own licenses" policy
    - Create: New policy with better conditional logic that doesn't block anonymous access
*/

-- Drop the problematic policy
DROP POLICY IF EXISTS "Users can view own licenses" ON user_licenses;

-- Create a better policy that doesn't interfere with anonymous operations
CREATE POLICY "Authenticated users can view own licenses"
  ON user_licenses
  FOR SELECT
  TO authenticated
  USING (
    email = (SELECT email FROM auth.users WHERE id = auth.uid())::text
  );
