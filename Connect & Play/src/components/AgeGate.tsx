import { useEffect, useState } from "react";
import { isAgeVerified, setAgeVerified } from "@/lib/age-gate";
import { SITE_NAME } from "@/lib/brand";

export function AgeGate({ children }: { children: React.ReactNode }) {
  const [ok, setOk] = useState(true);
  useEffect(() => { setOk(isAgeVerified()); }, []);
  if (ok) return <>{children}</>;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background px-6">
      <div className="max-w-md w-full text-center">
        <p className="text-xs tracking-[0.3em] text-primary uppercase mb-6">Adults Only · 18+</p>
        <h1 className="font-display text-5xl md:text-6xl text-gold-gradient mb-6">{SITE_NAME}</h1>
        <p className="text-muted-foreground text-sm leading-relaxed mb-10">
          This site contains adult-oriented content intended for audiences aged 18 and over.
          By entering, you confirm you are of legal age in your jurisdiction and consent to viewing
          mature material. All performers are verified to be 18+.
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => { setAgeVerified(); setOk(true); }}
            className="gold-gradient text-primary-foreground px-8 py-3 text-sm tracking-widest uppercase rounded-sm hover:opacity-90 transition"
          >
            I am 18+ · Enter
          </button>
          <a
            href="https://www.google.com"
            className="px-6 py-3 text-sm tracking-widest uppercase border border-border rounded-sm text-muted-foreground hover:bg-secondary transition"
          >
            Exit
          </a>
        </div>
        <p className="text-[10px] text-muted-foreground mt-8 tracking-wider">
          18 U.S.C. § 2257 record-keeping requirements compliance statement available on request.
        </p>
      </div>
    </div>
  );
}
