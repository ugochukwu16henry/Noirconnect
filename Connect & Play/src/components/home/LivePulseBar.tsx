import { useEffect, useState } from "react";
import { Eye, Flame, Star, Users } from "lucide-react";

function useAnimatedCount(target: number, duration = 2200) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let start: number | null = null;
    let frame: number;
    const step = (ts: number) => {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(eased * target));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

const PULSE_ITEMS = [
  { icon: Eye, label: "watching now", base: 847, variance: 120 },
  { icon: Flame, label: "uploads today", base: 312, variance: 45 },
  { icon: Star, label: "avg rating", base: 47, variance: 0, suffix: "★", divide: 10 },
  { icon: Users, label: "verified creators", base: 1284, variance: 0 },
];

function PulseStat({ icon: Icon, label, base, variance, suffix, divide }: (typeof PULSE_ITEMS)[0]) {
  const [live, setLive] = useState(base);
  const display = useAnimatedCount(divide ? live : live, 1800);
  const formatted = divide ? (display / divide).toFixed(1) : display.toLocaleString();

  useEffect(() => {
    const tick = () => {
      if (variance > 0) {
        setLive(base + Math.floor(Math.random() * variance));
      }
    };
    tick();
    const interval = setInterval(tick, 8000 + Math.random() * 4000);
    return () => clearInterval(interval);
  }, [base, variance]);

  return (
    <div className="flex items-center gap-3 shrink-0 px-6">
      <Icon className="w-3.5 h-3.5 text-primary" />
      <span className="text-sm font-medium tabular-nums">
        {formatted}
        {suffix ?? ""}
      </span>
      <span className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">{label}</span>
    </div>
  );
}

export function LivePulseBar() {
  return (
    <div className="border-y border-border bg-card/60 backdrop-blur-sm overflow-hidden">
      <div className="flex animate-marquee hover:[animation-play-state:paused] py-4">
        {[...PULSE_ITEMS, ...PULSE_ITEMS].map((item, i) => (
          <PulseStat key={`${item.label}-${i}`} {...item} />
        ))}
      </div>
    </div>
  );
}
