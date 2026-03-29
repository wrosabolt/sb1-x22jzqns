/*
  # Create user progress tracking system
  
  1. New Tables
    - `user_progress`
      - `id` (uuid, primary key)
      - `user_email` (text, indexed) - User identifier
      - `section_1_completed` (boolean, default: false) - Knowledge extraction & niche selection
      - `section_2_completed` (boolean, default: false) - Tone learning (future)
      - `section_3_completed` (boolean, default: false) - Reserved for future
      - `section_4_completed` (boolean, default: false) - Reserved for future
      - `current_section` (integer, default: 1) - Which section user is currently working on
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on user_progress table
    - Allow anon role to read/update (users verified at app entry)
    - Add unique constraint on user_email
  
  3. Indexes
    - Index on user_email for fast lookups
*/

CREATE TABLE IF NOT EXISTS user_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email text NOT NULL UNIQUE,
  section_1_completed boolean DEFAULT false,
  section_2_completed boolean DEFAULT false,
  section_3_completed boolean DEFAULT false,
  section_4_completed boolean DEFAULT false,
  current_section integer DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_user_progress_email ON user_progress(user_email);

CREATE POLICY "Allow verified users to read progress"
  ON user_progress FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow verified users to insert progress"
  ON user_progress FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow verified users to update progress"
  ON user_progress FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);