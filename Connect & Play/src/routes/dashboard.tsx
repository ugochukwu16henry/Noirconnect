import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/Nav";
import { useQuery } from "@tanstack/react-query";
import { tierBadgeClass } from "@/lib/tier";
import type { VideoCardData } from "@/components/VideoCard";
import { toast } from "sonner";
import { seedFromOpenApi } from "@/lib/seed.functions";
import { SITE_NAME } from "@/lib/brand";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: `Studio — ${SITE_NAME}` }, { name: "description", content: "Your creator studio." }] }),
  component: Dashboard,
});

function Dashboard() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<{ handle: string; bio: string | null; is_creator: boolean; age_verified: boolean; is_premium: boolean } | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      if (!u) { router.navigate({ to: "/auth" }); return; }
      setUserId(u.id);
    });
  }, [router]);

  useEffect(() => {
    if (!userId) return;
    supabase.from("profiles").select("handle,bio,is_creator,age_verified,is_premium").eq("id", userId).maybeSingle()
      .then(({ data }) => setProfile(data as any));
  }, [userId]);

  const { data: videos, refetch } = useQuery({
    queryKey: ["my-videos", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("videos")
        .select("id,title,thumbnail_url,tier,views_count,ratings_avg,ratings_count")
        .eq("creator_id", userId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as VideoCardData[];
    },
  });

  const becomeCreator = async () => {
    if (!userId) return;
    const { error } = await supabase.from("profiles").update({ is_creator: true, age_verified: true }).eq("id", userId);
    if (error) { toast.error(error.message); return; }
    toast.success("Creator status activated (demo · KYC pending).");
    setProfile((p) => p ? { ...p, is_creator: true, age_verified: true } : p);
  };

  const del = async (id: string) => {
    if (!confirm("Delete this video?")) return;
    const { error } = await supabase.from("videos").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Deleted");
    refetch();
  };

  const seed = useServerFn(seedFromOpenApi);
  const [seeding, setSeeding] = useState(false);
  const runSeed = async () => {
    setSeeding(true);
    try {
      const res = await seed({ data: { count: 20 } });
      toast.success(`Imported ${res.inserted} videos to your library.`);
      setProfile((p) => p ? { ...p, is_creator: true, age_verified: true } : p);
      refetch();
    } catch (e: any) {
      toast.error(e.message ?? "Import failed");
    } finally { setSeeding(false); }
  };

  if (!profile) return <div className="min-h-screen"><Nav /><p className="p-12 text-muted-foreground">Loading studio…</p></div>;

  const totalViews = videos?.reduce((s, v) => s + v.views_count, 0) ?? 0;
  const avgRating = videos && videos.length ? (videos.reduce((s, v) => s + v.ratings_avg, 0) / videos.length) : 0;

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="max-w-6xl mx-auto px-6 py-12">
        <p className="text-[10px] tracking-[0.3em] text-primary uppercase mb-3">Studio</p>
        <h1 className="font-display text-5xl mb-2">@{profile.handle}</h1>
        <p className="text-muted-foreground text-sm mb-10">
          {profile.is_creator ? "Verified creator" : "Viewer account"} ·
          {profile.age_verified ? " 18+ verified" : " ID verification pending"} ·
          {profile.is_premium ? " Premium member" : " Free tier"}
        </p>

        {!profile.is_creator && (
          <div className="border border-primary/40 rounded-sm p-6 bg-card mb-10 flex flex-wrap justify-between items-center gap-4">
            <div>
              <p className="font-display text-2xl mb-1">Become a creator</p>
              <p className="text-sm text-muted-foreground">Submit ID, sign 2257 documentation, start uploading.</p>
            </div>
            <button onClick={becomeCreator} className="gold-gradient text-primary-foreground px-6 py-3 text-xs tracking-[0.25em] uppercase rounded-sm hover:opacity-90 transition">
              Begin Verification
            </button>
          </div>
        )}

        {profile.is_creator && (
          <>
            <div className="grid grid-cols-3 gap-4 mb-10">
              <Stat label="Videos" value={videos?.length ?? 0} />
              <Stat label="Total views" value={totalViews.toLocaleString()} />
              <Stat label="Avg rating" value={avgRating.toFixed(2) + " ★"} />
            </div>

            <div className="border border-primary/40 rounded-sm p-5 bg-card mb-6 flex flex-wrap justify-between items-center gap-3">
              <div className="min-w-0">
                <p className="font-display text-xl mb-1">Stock the library</p>
                <p className="text-xs text-muted-foreground">Pull 20 fresh videos into your {SITE_NAME} library.</p>
              </div>
              <button onClick={runSeed} disabled={seeding}
                className="border border-primary text-primary px-5 py-2 text-xs tracking-[0.25em] uppercase rounded-sm hover:bg-primary hover:text-primary-foreground transition disabled:opacity-50">
                {seeding ? "Importing…" : "Import 20 videos"}
              </button>
            </div>

            <div className="flex justify-between items-center mb-6">
              <h2 className="font-display text-3xl">Your uploads</h2>
              <Link to="/upload" className="gold-gradient text-primary-foreground px-5 py-2 text-xs tracking-[0.25em] uppercase rounded-sm hover:opacity-90">
                New Upload
              </Link>
            </div>

            {videos && videos.length > 0 ? (
              <div className="border border-border rounded-sm divide-y divide-border">
                {videos.map((v) => (
                  <div key={v.id} className="p-4 flex items-center gap-4">
                    <div className="w-24 h-14 bg-secondary rounded-sm overflow-hidden shrink-0">
                      {v.thumbnail_url && <img src={v.thumbnail_url} alt="" className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{v.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {v.views_count.toLocaleString()} views · {v.ratings_avg.toFixed(1)}★ ({v.ratings_count})
                      </p>
                    </div>
                    <span className={`text-[10px] tracking-[0.2em] uppercase px-2 py-1 border rounded-sm ${tierBadgeClass(v.tier)}`}>
                      {v.tier}
                    </span>
                    <Link to="/watch/$id" params={{ id: v.id }} className="text-xs text-muted-foreground hover:text-primary">View</Link>
                    <button onClick={() => del(v.id)} className="text-xs text-muted-foreground hover:text-destructive">Delete</button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm py-16 text-center border border-dashed border-border rounded-sm">
                No uploads yet. <Link to="/upload" className="text-primary underline">Upload your first video.</Link>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border border-border rounded-sm p-5 bg-card">
      <p className="text-[10px] tracking-[0.3em] text-muted-foreground uppercase mb-2">{label}</p>
      <p className="font-display text-3xl text-gold-gradient">{value}</p>
    </div>
  );
}
