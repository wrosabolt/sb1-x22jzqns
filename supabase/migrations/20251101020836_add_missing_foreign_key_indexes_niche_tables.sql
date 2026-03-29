/*
  # Add Missing Foreign Key Indexes for Niche Tables

  ## Changes Made

  ### Foreign Key Indexes Added
  - `niche_research.user_id` - Improves performance for user-based queries
  - `niche_research.niche_suggestion_id` - Improves performance for suggestion lookups
  - `niche_suggestions.user_id` - Improves performance for user-based queries
  - `niche_suggestions.assessment_id` - Improves performance for assessment lookups

  ## Performance Impact
  These indexes will significantly improve query performance when:
  - Fetching niche research by user
  - Looking up research by suggestion
  - Fetching suggestions by user
  - Looking up suggestions by assessment

  ## Note
  The previously created indexes (idx_knowledge_assessments_user_id, idx_user_documents_*)
  show as "unused" because they are brand new. They will be used as the application queries
  the database and should not be dropped.
*/

-- ============================================================================
-- ADD MISSING FOREIGN KEY INDEXES FOR NICHE TABLES
-- ============================================================================

-- Index for niche_research.user_id foreign key
CREATE INDEX IF NOT EXISTS idx_niche_research_user_id_fkey 
ON public.niche_research(user_id);

-- Index for niche_research.niche_suggestion_id foreign key
CREATE INDEX IF NOT EXISTS idx_niche_research_niche_suggestion_id_fkey 
ON public.niche_research(niche_suggestion_id);

-- Index for niche_suggestions.user_id foreign key
CREATE INDEX IF NOT EXISTS idx_niche_suggestions_user_id_fkey 
ON public.niche_suggestions(user_id);

-- Index for niche_suggestions.assessment_id foreign key
CREATE INDEX IF NOT EXISTS idx_niche_suggestions_assessment_id_fkey 
ON public.niche_suggestions(assessment_id);