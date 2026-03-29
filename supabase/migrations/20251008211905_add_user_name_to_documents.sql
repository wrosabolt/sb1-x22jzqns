/*
  # Add user_name field to user_documents table

  1. Changes
    - Add `user_name` (text, not null) to user_documents table
    - This stores the name of the user who created the document
    
  2. Notes
    - user_name is separate from user_email for display purposes
    - This allows for proper attribution in document listings
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_documents' AND column_name = 'user_name'
  ) THEN
    ALTER TABLE user_documents ADD COLUMN user_name text NOT NULL DEFAULT '';
  END IF;
END $$;
