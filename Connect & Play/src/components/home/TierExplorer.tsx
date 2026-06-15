import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Lock } from "lucide-react";

const TIERS = [
  {
    k: "Basic",
    slug: "basic" as const,
    tag: "Open floor",
    v: "New uploads, 480p, ad-supported. Your entry point.",
    perks: ["480p streaming", "Full catalogue access", "Community ratings"],
  },
  {
    k: "Standard",
    slug: "standard" as const,
    tag: "Rising creators",
    v: "3.5★ + 1k views unlocks 720p and removes ads.",
    perks: ["720p HD", "Ad-free viewing", "Extended catalogue"],
  },
  {
    k: "Pro",
    slug: "pro" as const,
    tag: "Established",
    v: "4.2★ + 10k views. 1080p and revenue share.",
    perks: ["1080p Full HD", "Revenue share", "Priority surfacing"],
  },
  {
    k: "Premium",
    slug: "premium" as const,
    tag: "The locked floor",
    v: "4.7★ + 50k views. Paywall, top earners only.",
    perks: ["Curated catalogue", "Exclusive scenes", "Members-only floor"],
    locked: true,
  },
];

export function TierExplorer() {
  const [active, setActive] = useState(0);
  const tier = TIERS[active];

  return (
    <section className="border-t border-border bg-card/30">
      <div className="max-w-6xl mx-auto px-6 py-24">
        <p className="text-[10px] tracking-[0.3em] text-primary uppercase mb-3 text-center">The ladder</p>
        <h2 className="font-display text-4xl md:text-5xl mb-12 text-center">Climb the tiers.</h2>

        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {TIERS.map((t, i) => (
            <button
              key={t.k}
              type="button"
              onClick={() => setActive(i)}
              className={`px-5 py-2.5 text-[10px] tracking-[0.2em] uppercase rounded-sm border transition-all duration-300 ${
                active === i
                  ? "gold-gradient text-primary-foreground border-transparent shadow-[0_0_30px_-6px_var(--gold-soft)] scale-105"
                  : "border-border text-muted-foreground hover:text-foreground hover:border-primary/30"
              }`}
            >
              {t.k}
            </button>
          ))}
        </div>

        <div
          key={tier.k}
          className="max-w-2xl mx-auto border border-border rounded-sm p-8 md:p-10 bg-card animate-fade-up"
        >
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <p className="text-[10px] tracking-[0.3em] text-primary uppercase mb-2">Tier {active + 1}</p>
              <h3 className="font-display text-3xl md:text-4xl flex items-center gap-3">
                {tier.k}
                {tier.locked && <Lock className="w-5 h-5 text-primary" />}
              </h3>
              <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mt-2">{tier.tag}</p>
            </div>
          </div>

          <p className="text-muted-foreground leading-relaxed mb-8">{tier.v}</p>

          <ul className="space-y-3 mb-8">
            {tier.perks.map((perk) => (
              <li key={perk} className="flex items-center gap-3 text-sm">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/15 flex items-center justify-center">
                  <Check className="w-3 h-3 text-primary" />
                </span>
                {perk}
              </li>
            ))}
          </ul>

          <Link
            to={tier.locked ? "/premium" : "/browse"}
            search={tier.locked ? undefined : {}}
            className="inline-block gold-gradient text-primary-foreground px-6 py-2.5 text-[10px] tracking-[0.25em] uppercase rounded-sm hover:opacity-90 transition"
          >
            {tier.locked ? "Unlock Premium" : `Browse ${tier.k}`}
          </Link>
        </div>
      </div>
    </section>
  );
}
