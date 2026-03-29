/*
  # Fix Security and Performance Issues

  ## Changes Made

  ### 1. Add Missing Indexes for Foreign Keys
  - Add index on `knowledge_assessments.user_id`
  - Add index on `user_documents.assessment_id`
  - Add index on `user_documents.niche_selection_id`
  - Add index on `user_documents.research_id`

  ### 2. Optimize RLS Policies (Auth Function Initialization)
  Replace `auth.uid()` with `(select auth.uid())` in all policies to prevent re-evaluation for each row:
  - knowledge_assessments table policies
  - niche_suggestions table policies
  - niche_research table policies

  ### 3. Remove Unused Indexes
  Drop indexes that are not being used to reduce maintenance overhead

  ### 4. Fix Function Search Path
  Set immutable search_path for `update_updated_at_column` function

  ## Performance Impact
  These changes will significantly improve query performance at scale by:
  - Enabling faster foreign key lookups
  - Reducing RLS policy evaluation overhead
  - Cleaning up unused indexes
*/

-- ============================================================================
-- 1. ADD MISSING FOREIGN KEY INDEXES
-- ============================================================================

-- Index for knowledge_assessments.user_id foreign key
CREATE INDEX IF NOT EXISTS idx_knowledge_assessments_user_id 
ON public.knowledge_assessments(user_id);

-- Index for user_documents.assessment_id foreign key
CREATE INDEX IF NOT EXISTS idx_user_documents_assessment_id 
ON public.user_documents(assessment_id);

-- Index for user_documents.niche_selection_id foreign key
CREATE INDEX IF NOT EXISTS idx_user_documents_niche_selection_id 
ON public.user_documents(niche_selection_id);

-- Index for user_documents.research_id foreign key
CREATE INDEX IF NOT EXISTS idx_user_documents_research_id 
ON public.user_documents(research_id);

-- ============================================================================
-- 2. OPTIMIZE RLS POLICIES - KNOWLEDGE_ASSESSMENTS
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can read own assessments" ON public.knowledge_assessments;
DROP POLICY IF EXISTS "Users can insert own assessments" ON public.knowledge_assessments;
DROP POLICY IF EXISTS "Users can update own assessments" ON public.knowledge_assessments;
DROP POLICY IF EXISTS "Users can delete own assessments" ON public.knowledge_assessments;

-- Recreate with optimized auth.uid() calls
CREATE POLICY "Users can read own assessments"
  ON public.knowledge_assessments
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can insert own assessments"
  ON public.knowledge_assessments
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update own assessments"
  ON public.knowledge_assessments
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can delete own assessments"
  ON public.knowledge_assessments
  FOR DELETE
  TO authenticated
  USING (user_id = (select auth.uid()));

-- ============================================================================
-- 3. OPTIMIZE RLS POLICIES - NICHE_SUGGESTIONS
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own niche suggestions" ON public.niche_suggestions;
DROP POLICY IF EXISTS "Users can insert own niche suggestions" ON public.niche_suggestions;
DROP POLICY IF EXISTS "Users can update own niche suggestions" ON public.niche_suggestions;
DROP POLICY IF EXISTS "Users can delete own niche suggestions" ON public.niche_suggestions;

-- Recreate with optimized auth.uid() calls
CREATE POLICY "Users can view own niche suggestions"
  ON public.niche_suggestions
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can insert own niche suggestions"
  ON public.niche_suggestions
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update own niche suggestions"
  ON public.niche_suggestions
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can delete own niche suggestions"
  ON public.niche_suggestions
  FOR DELETE
  TO authenticated
  USING (user_id = (select auth.uid()));

-- ============================================================================
-- 4. OPTIMIZE RLS POLICIES - NICHE_RESEARCH
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own niche research" ON public.niche_research;
DROP POLICY IF EXISTS "Users can insert own niche research" ON public.niche_research;
DROP POLICY IF EXISTS "Users can update own niche research" ON public.niche_research;
DROP POLICY IF EXISTS "Users can delete own niche research" ON public.niche_research;

-- Recreate with optimized auth.uid() calls
CREATE POLICY "Users can view own niche research"
  ON public.niche_research
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can insert own niche research"
  ON public.niche_research
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update own niche research"
  ON public.niche_research
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can delete own niche research"
  ON public.niche_research
  FOR DELETE
  TO authenticated
  USING (user_id = (select auth.uid()));

-- ============================================================================
-- 5. REMOVE UNUSED INDEXES
-- ============================================================================

-- User licenses
DROP INDEX IF EXISTS public.idx_user_licenses_order_id;

-- User documents
DROP INDEX IF EXISTS public.idx_user_documents_user_email;
DROP INDEX IF EXISTS public.idx_user_documents_document_type;
DROP INDEX IF EXISTS public.idx_user_documents_created_at;

-- Niche research
DROP INDEX IF EXISTS public.idx_niche_research_status;
DROP INDEX IF EXISTS public.idx_niche_research_user_id;
DROP INDEX IF EXISTS public.idx_niche_research_niche_suggestion_id;

-- Niche suggestions
DROP INDEX IF EXISTS public.idx_niche_suggestions_user_id;
DROP INDEX IF EXISTS public.idx_niche_suggestions_assessment_id;

-- Webhook logs
DROP INDEX IF EXISTS public.idx_webhook_logs_processed;
DROP INDEX IF EXISTS public.idx_webhook_logs_event_type;
DROP INDEX IF EXISTS public.idx_webhook_logs_created_at;

-- Login attempts
DROP INDEX IF EXISTS public.idx_login_attempts_email;
DROP INDEX IF EXISTS public.idx_login_attempts_created_at;
DROP INDEX IF EXISTS public.idx_login_attempts_success;

-- ============================================================================
-- 6. FIX FUNCTION SEARCH PATH
-- ============================================================================

-- Recreate the update_updated_at_column function with immutable search_path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;