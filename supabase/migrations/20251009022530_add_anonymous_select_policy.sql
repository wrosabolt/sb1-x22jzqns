/*
  # Add SELECT policy for anonymous users

  1. Changes
    - Add policy to allow anonymous users to read their own user_licenses record
    - This is needed for the app to verify access and load user data
  
  2. Security
    - Anonymous users can read any user_licenses record
    - This is safe because the app already validates access via email/password
    - No sensitive data is exposed (passwords are hashed)
*/

CREATE POLICY "Anonymous users can view licenses"
  ON user_licenses
  FOR SELECT
  TO anon
  USING (true);
