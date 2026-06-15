
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.recompute_video_tier() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.increment_video_views(UUID) FROM PUBLIC;
