CREATE TABLE public.analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NULL,
  owner_token_hash text NOT NULL,
  file_name text NOT NULL,
  storage_path text NOT NULL UNIQUE,
  file_type text NOT NULL CHECK (file_type IN ('image/jpeg','image/png','image/webp')),
  file_size bigint NOT NULL CHECK (file_size > 0 AND file_size <= 26214400),
  image_width integer NULL,
  image_height integer NULL,
  analysis_mode text NOT NULL CHECK (analysis_mode IN ('quick','deep')),
  status text NOT NULL DEFAULT 'uploaded' CHECK (status IN ('uploaded','queued','processing','completed','failed')),
  result_classification text NULL CHECK (result_classification IN ('none','conventional','ai-enhancement','ai-manipulation')),
  overall_confidence numeric NULL CHECK (overall_confidence BETWEEN 0 AND 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz NULL
);
CREATE INDEX analyses_owner_created_idx ON public.analyses (owner_token_hash, created_at DESC);
CREATE INDEX analyses_user_created_idx ON public.analyses (user_id, created_at DESC);
CREATE INDEX analyses_status_idx ON public.analyses (status);

CREATE TABLE public.analysis_findings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id uuid NOT NULL REFERENCES public.analyses(id) ON DELETE CASCADE,
  category text NOT NULL,
  status text NOT NULL DEFAULT 'not_evaluated' CHECK (status IN ('not_evaluated','normal','suspicious','inconclusive')),
  confidence numeric NULL CHECK (confidence BETWEEN 0 AND 1),
  explanation text NULL,
  region_data jsonb NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX analysis_findings_analysis_idx ON public.analysis_findings (analysis_id);

CREATE TABLE public.image_metadata (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id uuid NOT NULL UNIQUE REFERENCES public.analyses(id) ON DELETE CASCADE,
  metadata_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  metadata_status text NOT NULL DEFAULT 'missing' CHECK (metadata_status IN ('available','partial','missing')),
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.analyses TO service_role;
GRANT ALL ON public.analysis_findings TO service_role;
GRANT ALL ON public.image_metadata TO service_role;

ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analysis_findings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.image_metadata ENABLE ROW LEVEL SECURITY;
-- No anon/authenticated policies: all access goes through server functions that verify the owner token.
-- When sign-in is added, add policies scoped to auth.uid() = user_id.