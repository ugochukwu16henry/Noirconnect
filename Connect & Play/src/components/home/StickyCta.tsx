import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { X } from "lucide-react";

export function StickyCta() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > window.innerHeight * 0.85);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (dismissed || !visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 p-4 animate-fade-up">
      <div className="max-w-lg mx-auto flex items-center gap-3 px-5 py-3.5 rounded-sm border border-primary/30 bg-card/95 backdrop-blur-md shadow-[0_-8px_40px_-12px_rgba(0,0,0,0.5)]">
        <p className="flex-1 text-xs text-muted-foreground">
          <span className="text-foreground font-medium">Still here?</span> The floor&apos;s waiting.
        </p>
        <Link
          to="/browse"
          className="shrink-0 gold-gradient text-primary-foreground px-4 py-2 text-[10px] tracking-[0.2em] uppercase rounded-sm hover:opacity-90 transition"
        >
          Browse now
        </Link>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="shrink-0 p-1 text-muted-foreground hover:text-foreground transition"
          aria-label="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
