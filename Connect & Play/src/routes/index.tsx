import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { HeroSection } from "@/components/home/HeroSection";
import { LivePulseBar } from "@/components/home/LivePulseBar";
import { MoodGrid } from "@/components/home/MoodGrid";
import { ScrollProgress } from "@/components/home/ScrollProgress";
import { StickyCta } from "@/components/home/StickyCta";
import { TierExplorer } from "@/components/home/TierExplorer";
import { TrendingRail } from "@/components/home/TrendingRail";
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
      <ScrollProgress />
      <Nav />
      <HeroSection />
      <LivePulseBar />
      <TrendingRail />
      <MoodGrid />
      <TierExplorer />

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

      <StickyCta />
    </div>
  );
}
