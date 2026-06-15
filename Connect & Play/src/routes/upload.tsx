import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/Nav";
import { toast } from "sonner";
import { SITE_NAME } from "@/lib/brand";

export const Route = createFileRoute("/upload")({
  head: () => ({ meta: [{ title: `Upload — ${SITE_NAME}` }, { name: "description", content: "Upload a new video." }] }),
  component: Upload,
});

function Upload() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      if (!u) { router.navigate({ to: "/auth" }); return; }
      setUserId(u.id);
    });
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setLoading(true);
    try {
      const { data: prof } = await supabase.from("profiles").select("is_creator").eq("id", userId).maybeSingle();
      if (!prof?.is_creator) throw new Error("You must complete creator verification first.");

      const { data, error } = await supabase.from("videos").insert({
        creator_id: userId, title, description,
        thumbnail_url: thumbnail || null,
        video_url: videoUrl || null,
        tier: "basic",
      }).select("id").single();
      if (error) throw error;
      toast.success("Uploaded to Basic tier.");
      router.navigate({ to: "/watch/$id", params: { id: data.id } });
    } catch (err: any) {
      toast.error(err.message);
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="max-w-2xl mx-auto px-6 py-12">
        <p className="text-[10px] tracking-[0.3em] text-primary uppercase mb-3">New Upload</p>
        <h1 className="font-display text-5xl mb-3">Add to the floor</h1>
        <p className="text-muted-foreground text-sm mb-10">
          Videos start in Basic. As ratings and views grow, they're promoted automatically.
          For this MVP, paste hosted video and thumbnail URLs (HLS/MP4 + JPG).
        </p>

        <form onSubmit={submit} className="space-y-4">
          <Field label="Title">
            <input required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-input border border-border rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-primary" />
          </Field>
          <Field label="Description">
            <textarea rows={3} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-input border border-border rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-primary" />
          </Field>
          <Field label="Thumbnail URL">
            <input type="url" value={thumbnail} onChange={(e) => setThumbnail(e.target.value)} placeholder="https://…/cover.jpg"
              className="w-full bg-input border border-border rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-primary" />
          </Field>
          <Field label="Video URL (MP4, HLS .m3u8, YouTube or Vimeo)">
            <input type="url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://cdn.example.com/video.mp4 or https://youtu.be/…"
              className="w-full bg-input border border-border rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-primary" />
          </Field>
          <p className="text-[10px] text-muted-foreground tracking-wider">
            By uploading you confirm all performers are 18+, have signed consent, and you hold 2257 records.
          </p>
          <button disabled={loading} className="w-full gold-gradient text-primary-foreground py-3 text-xs tracking-[0.25em] uppercase rounded-sm hover:opacity-90 disabled:opacity-50">
            {loading ? "Uploading…" : "Publish to Basic"}
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[10px] tracking-[0.3em] text-muted-foreground uppercase block mb-2">{label}</span>
      {children}
    </label>
  );
}
