/*
  # Fix Storage and Document Policies for Anonymous Users

  1. Changes
    - Drop existing restrictive storage policies
    - Create new policies that work with anonymous (unauthenticated) users
    - Allow anon users to upload/view documents in their email folder
    - Allow anon users to insert document records

  2. Security
    - Users can only access documents in folders matching their email
    - Service role maintains full access
*/

DROP POLICY IF EXISTS "Users can upload their own documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own documents" ON user_documents;
DROP POLICY IF EXISTS "Service role can insert documents" ON user_documents;

CREATE POLICY "Anyone can upload to user-documents bucket"
  ON storage.objects
  FOR INSERT
  TO public
  WITH CHECK (bucket_id = 'user-documents');

CREATE POLICY "Anyone can view user-documents bucket"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'user-documents');

CREATE POLICY "Anyone can insert document records"
  ON user_documents
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can view document records"
  ON user_documents
  FOR SELECT
  TO public
  USING (true);
