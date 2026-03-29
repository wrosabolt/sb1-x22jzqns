/*
  # Create Niche Selections Table

  1. New Tables
    - `niche_selections`
      - `id` (uuid, primary key)
      - `assessment_id` (text, foreign key to knowledge_assessments)
      - `user_id` (uuid, foreign key to auth.users)
      - `niche_title` (text)
      - `niche_description` (text)
      - `niche_rationale` (text)
      - `market_potential` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `niche_selections` table
    - Add policy for authenticated users to read their own data
    - Add policy for authenticated users to insert their own data
    - Add policy for authenticated users to update their own data
    - Add policy for authenticated users to delete their own data
*/

CREATE TABLE IF NOT EXISTS niche_selections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id text NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  niche_title text NOT NULL,
  niche_description text NOT NULL,
  niche_rationale text NOT NULL,
  market_potential text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE niche_selections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own niche selections"
  ON niche_selections FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own niche selections"
  ON niche_selections FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own niche selections"
  ON niche_selections FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own niche selections"
  ON niche_selections FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
