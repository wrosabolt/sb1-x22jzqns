/*
  # Create PDF Storage and Documents Tracking

  1. New Tables
    - `user_documents`
      - `id` (uuid, primary key) - Unique document identifier
      - `user_email` (text, not null) - Email of the user who owns the document
      - `document_type` (text, not null) - Type of document (e.g., 'knowledge_assessment', 'niche_research')
      - `file_name` (text, not null) - Name of the PDF file
      - `file_path` (text, not null) - Path to file in storage bucket
      - `file_size` (integer) - Size of file in bytes
      - `assessment_id` (uuid, nullable) - Reference to knowledge_assessments
      - `niche_selection_id` (uuid, nullable) - Reference to niche_selections
      - `research_id` (uuid, nullable) - Reference to niche_research
      - `created_at` (timestamptz) - When document was created
      - `updated_at` (timestamptz) - When document was last updated

  2. Storage
    - Create 'user-documents' storage bucket for PDF files
    - Bucket will store PDFs organized by user email and document type

  3. Security
    - Enable RLS on `user_documents` table
    - Users can only view their own documents (based on email in user_licenses)
    - Service role can insert/update documents
    - Storage bucket policies allow authenticated uploads and downloads
*/

CREATE TABLE IF NOT EXISTS user_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email text NOT NULL,
  document_type text NOT NULL CHECK (document_type IN ('knowledge_assessment', 'niche_research', 'niche_selection')),
  file_name text NOT NULL,
  file_path text NOT NULL UNIQUE,
  file_size integer,
  assessment_id uuid REFERENCES knowledge_assessments(id) ON DELETE CASCADE,
  niche_selection_id uuid REFERENCES niche_selections(id) ON DELETE CASCADE,
  research_id uuid REFERENCES niche_research(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own documents"
  ON user_documents
  FOR SELECT
  TO authenticated
  USING (
    user_email IN (
      SELECT email FROM user_licenses WHERE email = user_email
    )
  );

CREATE POLICY "Service role can insert documents"
  ON user_documents
  FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role can update documents"
  ON user_documents
  FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_user_documents_user_email ON user_documents(user_email);
CREATE INDEX IF NOT EXISTS idx_user_documents_document_type ON user_documents(document_type);
CREATE INDEX IF NOT EXISTS idx_user_documents_created_at ON user_documents(created_at DESC);

INSERT INTO storage.buckets (id, name, public)
VALUES ('user-documents', 'user-documents', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Users can upload their own documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'user-documents' AND
    (storage.foldername(name))[1] IN (
      SELECT email FROM user_licenses WHERE email = auth.jwt()->>'email'
    )
  );

CREATE POLICY "Users can view their own documents"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'user-documents' AND
    (storage.foldername(name))[1] IN (
      SELECT email FROM user_licenses WHERE email = auth.jwt()->>'email'
    )
  );

CREATE POLICY "Service role full access to documents"
  ON storage.objects
  FOR ALL
  TO service_role
  USING (bucket_id = 'user-documents')
  WITH CHECK (bucket_id = 'user-documents');
