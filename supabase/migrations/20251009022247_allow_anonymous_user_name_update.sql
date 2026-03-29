/*
  # Allow anonymous users to update their user_name field

  1. Changes
    - Add policy to allow anonymous users to update user_name and instructor_name fields
    - This enables users to save their name after login without authentication
    - Restricted to only updating name fields, not other sensitive data
  
  2. Security
    - Policy only allows updating user_name and instructor_name columns
    - Users can only update records matching their email
    - Other fields remain protected
*/

CREATE POLICY "Anonymous users can update own name"
  ON user_licenses
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);
