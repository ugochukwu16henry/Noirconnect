import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/Nav";
import { getRatingsDashboard } from "@/lib/admin.functions";
import { SITE_NAME } from "@/lib/brand";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: `Admin — ${SITE_NAME}` }, { name: "robots", content: "noindex" }],
  }),
  component: Admin,
});

function Admin() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const load = useServerFn(getRatingsDashboard);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session?.user) router.navigate({ to: "/auth" });
      else setReady(true);
    });
  }, [router]);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-ratings"],
    enabled: ready,
    queryFn: () => load(),
    retry: false,
  });

  useEffect(() => {
    if (error) toast.error((error as Error).message ?? "Access denied");
  }, [error]);

  if (!ready) {
    return (
      <div className="min-h-screen">
        <Nav />
        <p className="p-12 text-muted-foreground">Loading…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen">
        <Nav />
        <div className="max-w-lg mx-auto px-6 py-24 text-center">
          <p className="font-display text-3xl mb-3">Owner access only</p>
          <p className="text-sm text-muted-foreground mb-8">
            This panel is restricted to the {SITE_NAME} site owner.
          </p>
          <Link to="/dashboard" className="text-primary text-xs tracking-[0.2em] uppercase hover:underline">
            Back to studio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="max-w-6xl mx-auto px-6 py-12">
        <p className="text-[10px] tracking-[0.3em] text-primary uppercase mb-3">Owner panel</p>
        <h1 className="font-display text-5xl mb-2">Ratings activity</h1>
        <p className="text-muted-foreground text-sm mb-10">
          See who is rating videos on {SITE_NAME}.
        </p>

        <div className="grid grid-cols-2 gap-4 mb-10 max-w-md">
          <div className="border border-border rounded-sm p-5 bg-card">
            <p className="text-[10px] tracking-[0.3em] text-muted-foreground uppercase mb-2">Total ratings</p>
            <p className="font-display text-3xl text-gold-gradient">{data?.total ?? 0}</p>
          </div>
          <div className="border border-border rounded-sm p-5 bg-card">
            <p className="text-[10px] tracking-[0.3em] text-muted-foreground uppercase mb-2">Unique raters</p>
            <p className="font-display text-3xl text-gold-gradient">{data?.uniqueRaters ?? 0}</p>
          </div>
        </div>

        {isLoading ? (
          <p className="text-muted-foreground">Loading ratings…</p>
        ) : !data?.ratings.length ? (
          <p className="text-muted-foreground text-sm py-16 text-center border border-dashed border-border rounded-sm">
            No ratings yet. They will appear here when members rate videos.
          </p>
        ) : (
          <div className="border border-border rounded-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-card border-b border-border">
                <tr className="text-left text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                  <th className="p-4">When</th>
                  <th className="p-4">Member</th>
                  <th className="p-4">Video</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4">Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.ratings.map((r) => (
                  <tr key={r.id} className="hover:bg-card/50">
                    <td className="p-4 text-muted-foreground whitespace-nowrap">
                      {new Date(r.created_at).toLocaleString()}
                    </td>
                    <td className="p-4 font-medium">@{r.rater_handle}</td>
                    <td className="p-4 max-w-xs truncate">{r.video_title}</td>
                    <td className="p-4 text-primary">{r.stars}★</td>
                    <td className="p-4 text-xs text-muted-foreground uppercase tracking-wider">
                      {r.source === "catalog" ? "Floor" : "Upload"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
