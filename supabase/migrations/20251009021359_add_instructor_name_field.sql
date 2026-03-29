/*
  # Add instructor_name field to user_licenses

  1. Changes
    - Add `instructor_name` (text) to user_licenses table
    - This stores the instructor's name (e.g., "Wayne") for personalization
    - Different from user_name which stores the student's name
    
  2. Notes
    - instructor_name = the person teaching (Wayne)
    - user_name = the student taking the course
    - Both will be used for personalized messaging throughout the app
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_licenses' AND column_name = 'instructor_name'
  ) THEN
    ALTER TABLE user_licenses ADD COLUMN instructor_name text DEFAULT 'Wayne';
  END IF;
END $$;
