/*
  # Add user_name field to user_licenses table

  1. Changes
    - Add `user_name` (text, nullable) to user_licenses table
    - This stores the user's preferred name for personalization throughout the app
    
  2. Notes
    - Nullable to support existing records
    - Can be set when user first enters their name on welcome page
    - Will be used for personalized responses throughout the application
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_licenses' AND column_name = 'user_name'
  ) THEN
    ALTER TABLE user_licenses ADD COLUMN user_name text;
  END IF;
END $$;
