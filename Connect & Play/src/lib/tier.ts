export type Tier = "basic" | "standard" | "pro" | "premium";

export const TIER_META: Record<Tier, { label: string; color: string; description: string }> = {
  basic: { label: "Basic", color: "text-muted-foreground", description: "New uploads · 480p · ad-supported" },
  standard: { label: "Standard", color: "text-foreground", description: "720p · 3.5★ · 1,000+ views" },
  pro: { label: "Pro", color: "text-primary", description: "1080p · 4.2★ · 10,000+ views" },
  premium: { label: "Premium", color: "text-primary", description: "Premium paywall · 4.7★ · 50,000+ views" },
};

export function tierBadgeClass(tier: Tier) {
  if (tier === "premium") return "border-primary text-primary bg-primary/10";
  if (tier === "pro") return "border-primary/70 text-primary bg-primary/5";
  if (tier === "standard") return "border-border text-foreground bg-secondary";
  return "border-border text-muted-foreground bg-secondary/50";
}
