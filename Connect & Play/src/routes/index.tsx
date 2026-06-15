import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { CATEGORIES } from "@/lib/categories";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/brand";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${SITE_NAME} — ${SITE_TAGLINE}` },
      { name: "description", content: `${SITE_NAME} is a dark-luxury platform for verified adult creators. Tiered uploads, ratings-driven promotion, premium memberships.` },
      { property: "og:title", content: `${SITE_NAME} — Members' Studio` },
      { property: "og:description", content: "Verified creators. Tiered uploads. Premium-only spaces." },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <div className="min-h-screen">
      <Nav />
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--gold-soft),_transparent_60%)]" />
        <div className="relative max-w-5xl mx-auto px-6 pt-32 pb-40 text-center">
          <p className="text-[10px] md:text-xs tracking-[0.4em] text-primary uppercase mb-8">
            18+ · Verified Creators · Members Only
          </p>
          <h1 className="font-display text-6xl md:text-8xl leading-[0.95] mb-8">
            A quieter floor of the <span className="text-gold-gradient italic">adult internet</span>.
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-base md:text-lg leading-relaxed mb-12">
            {SITE_NAME} is a UGC studio where verified creators earn from tiered, rating-driven content.
            No noise, no leaks, no chargebacks — just craft and a paywall worth crossing.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/auth" className="gold-gradient text-primary-foreground px-8 py-3 text-xs tracking-[0.25em] uppercase rounded-sm hover:opacity-90 transition">
              Become a Member
            </Link>
            <Link to="/browse" className="px-8 py-3 text-xs tracking-[0.25em] uppercase border border-border rounded-sm hover:bg-secondary transition">
              Browse the Floor
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
            <div>
              <p className="text-[10px] tracking-[0.3em] text-primary uppercase mb-3">Categories</p>
              <h2 className="font-display text-4xl md:text-5xl">Pick your floor.</h2>
            </div>
            <Link to="/browse" className="text-[10px] tracking-[0.3em] uppercase text-primary hover:underline">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                to="/browse"
                search={{ cat: c.slug }}
                className="group relative aspect-square border border-border rounded-sm flex items-center justify-center text-center px-3 overflow-hidden hover:border-primary transition"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--gold-soft),_transparent_70%)] opacity-0 group-hover:opacity-100 transition duration-500" />
                <span className="relative font-display text-lg md:text-xl group-hover:text-gold-gradient transition">
                  {c.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border">

        <div className="max-w-6xl mx-auto px-6 py-24 grid md:grid-cols-4 gap-10">
          {[
            { k: "Basic", v: "Open floor. New uploads, 480p, ad-supported." },
            { k: "Standard", v: "3.5★ + 1k views. 720p, no ads." },
            { k: "Pro", v: "4.2★ + 10k views. 1080p, revenue share." },
            { k: "Premium", v: "4.7★ + 50k views. Paywall, top earners." },
          ].map((t, i) => (
            <div key={t.k} className="border-l border-border pl-5">
              <p className="text-[10px] tracking-[0.3em] text-primary uppercase mb-2">Tier {i + 1}</p>
              <h3 className="font-display text-2xl mb-2">{t.k}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{t.v}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-card">
        <div className="max-w-4xl mx-auto px-6 py-24 text-center">
          <p className="text-[10px] tracking-[0.3em] text-primary uppercase mb-6">House Rules</p>
          <h2 className="font-display text-4xl md:text-5xl mb-6">Verified, consensual, and yours.</h2>
          <p className="text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Every uploader passes ID verification. Every scene requires documented consent.
            Non-consensual, underage, or unlawful content is removed and reported. {SITE_NAME} is a
            creator economy — not a marketplace for in-person services.
          </p>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row gap-4 justify-between items-center text-xs text-muted-foreground tracking-wider">
          <p>© {SITE_NAME} · Adults Only</p>
          <p>18 U.S.C. § 2257 · Records on request</p>
        </div>
      </footer>
    </div>
  );
}
