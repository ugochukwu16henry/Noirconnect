/** Set VITE_UNLOCK_PREMIUM=true in .env to bypass the premium paywall (dev only). */
export function isPremiumLocked(tier: string) {
  if (import.meta.env.VITE_UNLOCK_PREMIUM === "true") return false;
  return tier === "premium";
}
