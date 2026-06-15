-- Site owner flag + ratings for catalogue (streamed) videos
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS public.external_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id TEXT NOT NULL,
  video_title TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (external_id, user_id)
);

GRANT SELECT ON public.external_ratings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.external_ratings TO authenticated;
GRANT ALL ON public.external_ratings TO service_role;

ALTER TABLE public.external_ratings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "external_ratings_select_all" ON public.external_ratings
  FOR SELECT USING (true);

CREATE POLICY "external_ratings_insert_own" ON public.external_ratings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "external_ratings_update_own" ON public.external_ratings
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "external_ratings_delete_own" ON public.external_ratings
  FOR DELETE USING (auth.uid() = user_id);
