import { Link, useRouter } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { Dices, Shuffle } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { toast } from "sonner";

function TiltCard({ slug, label }: { slug: string; label: string }) {
  const [transform, setTransform] = useState("");
  const [glow, setGlow] = useState({ x: 50, y: 50 });

  const onMove = useCallback((e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateX = ((y - rect.height / 2) / rect.height) * -12;
    const rotateY = ((x - rect.width / 2) / rect.width) * 12;
    setTransform(`perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`);
    setGlow({ x: (x / rect.width) * 100, y: (y / rect.height) * 100 });
  }, []);

  const onLeave = useCallback(() => {
    setTransform("perspective(600px) rotateX(0deg) rotateY(0deg) scale(1)");
  }, []);

  return (
    <Link
      to="/browse"
      search={{ cat: slug }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ transform, transition: "transform 0.15s ease-out" }}
      className="group relative aspect-square border border-border rounded-sm flex items-center justify-center text-center px-3 overflow-hidden hover:border-primary/60"
    >
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(circle at ${glow.x}% ${glow.y}%, var(--gold-soft), transparent 65%)`,
        }}
      />
      <span className="relative font-display text-lg md:text-xl group-hover:text-gold-gradient transition z-10">
        {label}
      </span>
    </Link>
  );
}

export function MoodGrid() {
  const router = useRouter();
  const [spinning, setSpinning] = useState(false);

  const surpriseMe = () => {
    if (spinning) return;
    setSpinning(true);
    const picks = [...CATEGORIES];
    let ticks = 0;
    const maxTicks = 12 + Math.floor(Math.random() * 8);
    const interval = setInterval(() => {
      const pick = picks[Math.floor(Math.random() * picks.length)];
      toast(`Feeling ${pick.label}…`, { duration: 400, position: "bottom-center" });
      ticks++;
      if (ticks >= maxTicks) {
        clearInterval(interval);
        setSpinning(false);
        toast.success(`${pick.label} it is.`, { position: "bottom-center" });
        router.navigate({ to: "/browse", search: { cat: pick.slug } });
      }
    }, 120);
  };

  return (
    <section className="border-t border-border">
      <div className="max-w-7xl mx-auto px-6 py-24">
        <div className="flex flex-wrap items-end justify-between mb-10 gap-4">
          <div>
            <p className="text-[10px] tracking-[0.3em] text-primary uppercase mb-3">Your vibe</p>
            <h2 className="font-display text-4xl md:text-5xl">Pick your floor.</h2>
            <p className="text-sm text-muted-foreground mt-3 max-w-md">
              Hover to feel the room. Click a mood — or let fate decide.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={surpriseMe}
              disabled={spinning}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-[10px] tracking-[0.25em] uppercase border border-primary/50 text-primary rounded-sm hover:bg-primary/10 transition disabled:opacity-50"
            >
              {spinning ? <Shuffle className="w-3.5 h-3.5 animate-spin" /> : <Dices className="w-3.5 h-3.5" />}
              Surprise me
            </button>
            <Link
              to="/browse"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-[10px] tracking-[0.25em] uppercase text-muted-foreground hover:text-foreground transition"
            >
              View all →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {CATEGORIES.map((c) => (
            <TiltCard key={c.slug} slug={c.slug} label={c.label} />
          ))}
        </div>
      </div>
    </section>
  );
}
