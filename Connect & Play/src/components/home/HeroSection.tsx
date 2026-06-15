import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { SITE_NAME } from "@/lib/brand";

const ROTATING_WORDS = ["adult internet", "members' studio", "creator economy", "locked floor"];

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [wordIndex, setWordIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 30 });

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setWordIndex((i) => (i + 1) % ROTATING_WORDS.length);
        setVisible(true);
      }, 400);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSpotlight({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  }, []);

  return (
    <section
      ref={sectionRef}
      onMouseMove={onMouseMove}
      className="relative overflow-hidden min-h-[92vh] flex items-center"
    >
      <div
        className="absolute inset-0 transition-[background] duration-700 ease-out pointer-events-none"
        style={{
          background: `radial-gradient(600px circle at ${spotlight.x}% ${spotlight.y}%, var(--gold-soft), transparent 70%)`,
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--gold-soft),_transparent_60%)] pointer-events-none" />
      <div className="absolute inset-0 home-grain opacity-[0.35] pointer-events-none" />

      <div className="absolute top-1/4 left-[8%] w-64 h-64 rounded-full bg-primary/5 blur-3xl animate-float-slow pointer-events-none" />
      <div className="absolute bottom-1/4 right-[10%] w-48 h-48 rounded-full bg-primary/8 blur-3xl animate-float-slower pointer-events-none" />

      <div className="relative max-w-5xl mx-auto px-6 pt-28 pb-32 text-center w-full">
        <p className="inline-flex items-center gap-2 text-[10px] md:text-xs tracking-[0.4em] text-primary uppercase mb-8 animate-fade-up">
          <Sparkles className="w-3 h-3" />
          18+ · Verified Creators · Members Only
        </p>

        <h1 className="font-display text-5xl sm:text-6xl md:text-8xl leading-[0.95] mb-8 animate-fade-up animation-delay-100">
          A quieter floor of the{" "}
          <span
            className={`inline-block text-gold-gradient italic transition-all duration-400 ${
              visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
            }`}
          >
            {ROTATING_WORDS[wordIndex]}
          </span>
          .
        </h1>

        <p className="text-muted-foreground max-w-xl mx-auto text-base md:text-lg leading-relaxed mb-12 animate-fade-up animation-delay-200">
          {SITE_NAME} is a UGC studio where verified creators earn from tiered, rating-driven content.
          No noise, no leaks, no chargebacks — just craft and a paywall worth crossing.
        </p>

        <div className="flex flex-wrap gap-3 justify-center animate-fade-up animation-delay-300">
          <Link
            to="/browse"
            className="group gold-gradient text-primary-foreground px-8 py-3.5 text-xs tracking-[0.25em] uppercase rounded-sm hover:opacity-90 transition inline-flex items-center gap-2 shadow-[0_0_40px_-8px_var(--gold-soft)]"
          >
            Start Watching
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            to="/auth"
            className="px-8 py-3.5 text-xs tracking-[0.25em] uppercase border border-border rounded-sm hover:bg-secondary hover:border-primary/40 transition"
          >
            Become a Member
          </Link>
        </div>

        <p className="mt-10 text-[10px] tracking-[0.3em] text-muted-foreground uppercase animate-fade-up animation-delay-400">
          Move your cursor · explore the floor below
        </p>
      </div>
    </section>
  );
}
