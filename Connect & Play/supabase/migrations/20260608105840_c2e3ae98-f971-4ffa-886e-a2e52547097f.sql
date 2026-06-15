
-- ENUM for tiers
CREATE TYPE public.video_tier AS ENUM ('basic','standard','pro','premium');

-- PROFILES
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  handle TEXT UNIQUE NOT NULL,
  bio TEXT,
  avatar_url TEXT,
  is_creator BOOLEAN NOT NULL DEFAULT false,
  age_verified BOOLEAN NOT NULL DEFAULT false,
  is_premium BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO anon;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select_all" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- VIDEOS
CREATE TABLE public.videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  video_url TEXT,
  tier public.video_tier NOT NULL DEFAULT 'basic',
  views_count INTEGER NOT NULL DEFAULT 0,
  ratings_avg NUMERIC(3,2) NOT NULL DEFAULT 0,
  ratings_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.videos TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.videos TO authenticated;
GRANT ALL ON public.videos TO service_role;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "videos_select_all" ON public.videos FOR SELECT USING (true);
CREATE POLICY "videos_insert_own" ON public.videos FOR INSERT WITH CHECK (auth.uid() = creator_id);
CREATE POLICY "videos_update_own" ON public.videos FOR UPDATE USING (auth.uid() = creator_id);
CREATE POLICY "videos_delete_own" ON public.videos FOR DELETE USING (auth.uid() = creator_id);

-- RATINGS
CREATE TABLE public.ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  video_id UUID NOT NULL REFERENCES public.videos(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (video_id, user_id)
);
GRANT SELECT ON public.ratings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ratings TO authenticated;
GRANT ALL ON public.ratings TO service_role;
ALTER TABLE public.ratings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ratings_select_all" ON public.ratings FOR SELECT USING (true);
CREATE POLICY "ratings_insert_own" ON public.ratings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "ratings_update_own" ON public.ratings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "ratings_delete_own" ON public.ratings FOR DELETE USING (auth.uid() = user_id);

-- AUTO-CREATE PROFILE
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, handle)
  VALUES (NEW.id, 'user_' || substr(replace(NEW.id::text,'-',''),1,10));
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- RECOMPUTE TIER ON RATING CHANGE
CREATE OR REPLACE FUNCTION public.recompute_video_tier()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_id UUID;
  v_avg NUMERIC;
  v_cnt INTEGER;
  v_views INTEGER;
  v_tier public.video_tier;
BEGIN
  v_id := COALESCE(NEW.video_id, OLD.video_id);
  SELECT COALESCE(AVG(stars),0), COUNT(*) INTO v_avg, v_cnt FROM public.ratings WHERE video_id = v_id;
  SELECT views_count INTO v_views FROM public.videos WHERE id = v_id;
  v_tier := 'basic';
  IF v_avg >= 3.5 AND v_views >= 1000 THEN v_tier := 'standard'; END IF;
  IF v_avg >= 4.2 AND v_views >= 10000 THEN v_tier := 'pro'; END IF;
  IF v_avg >= 4.7 AND v_views >= 50000 THEN v_tier := 'premium'; END IF;
  UPDATE public.videos SET ratings_avg = ROUND(v_avg,2), ratings_count = v_cnt, tier = v_tier, updated_at = now() WHERE id = v_id;
  RETURN NEW;
END; $$;
CREATE TRIGGER ratings_after_change
  AFTER INSERT OR UPDATE OR DELETE ON public.ratings
  FOR EACH ROW EXECUTE FUNCTION public.recompute_video_tier();

-- INCREMENT VIEWS RPC
CREATE OR REPLACE FUNCTION public.increment_video_views(p_video_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.videos SET views_count = views_count + 1 WHERE id = p_video_id;
END; $$;
GRANT EXECUTE ON FUNCTION public.increment_video_views(UUID) TO anon, authenticated;
