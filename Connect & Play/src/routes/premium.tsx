import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { SITE_NAME } from "@/lib/brand";

export const Route = createFileRoute("/premium")({
  head: () => ({ meta: [{ title: `Premium — ${SITE_NAME}` }, { name: "description", content: `${SITE_NAME} Premium membership.` }] }),
  component: Premium,
});

function Premium() {
  return (
    <div className="min-h-screen">
      <Nav />
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <p className="text-[10px] tracking-[0.4em] text-primary uppercase mb-6">Members · Premium</p>
        <h1 className="font-display text-5xl md:text-6xl mb-6">The locked floor.</h1>
        <p className="text-muted-foreground leading-relaxed mb-12 max-w-xl mx-auto">
          Premium membership unlocks every video rated 4.7★ with 50,000+ views. A flat monthly fee
          paid through an adult-friendly processor — no card statement noise, no chargebacks.
        </p>

        <div className="border border-primary/40 rounded-sm p-10 bg-card max-w-md mx-auto">
          <p className="text-[10px] tracking-[0.3em] uppercase text-primary mb-2">{SITE_NAME} Premium</p>
          <p className="font-display text-5xl text-gold-gradient mb-2">$24<span className="text-xl">/mo</span></p>
          <p className="text-xs text-muted-foreground mb-8">Billed monthly · cancel anytime</p>
          <ul className="text-sm text-left space-y-3 mb-8">
            <li>· Every Premium tier video</li>
            <li>· Early access to Pro tier uploads</li>
            <li>· 70/30 creator revenue share funds top performers</li>
            <li>· Discreet billing via CCBill / SegPay / crypto</li>
          </ul>
          <button disabled className="w-full gold-gradient text-primary-foreground py-3 text-xs tracking-[0.25em] uppercase rounded-sm opacity-60 cursor-not-allowed">
            Coming soon
          </button>
          <p className="text-[10px] text-muted-foreground mt-4">
            Payment integration ships after merchant account approval.
          </p>
        </div>

        <Link to="/browse" className="inline-block mt-10 text-xs tracking-[0.25em] uppercase text-muted-foreground hover:text-primary">
          ← Back to the floor
        </Link>
      </div>
    </div>
  );
}
