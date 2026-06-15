import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Nav } from "@/components/Nav";
import { toast } from "sonner";
import { SITE_NAME } from "@/lib/brand";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: `Enter ${SITE_NAME}` }, { name: "description", content: `Sign in or join ${SITE_NAME}.` }] }),
  component: AuthPage,
});

function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        toast.success(`Account created. Welcome to ${SITE_NAME}.`);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      router.navigate({ to: "/dashboard" });
    } catch (err: any) {
      toast.error(err.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    const res = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (res.error) { toast.error("Google sign-in failed"); return; }
    if (res.redirected) return;
    router.navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="max-w-md mx-auto px-6 py-24">
        <p className="text-[10px] tracking-[0.3em] text-primary uppercase mb-4 text-center">Members Only</p>
        <h1 className="font-display text-4xl text-center mb-2">
          {mode === "signup" ? `Join ${SITE_NAME}` : "Welcome back"}
        </h1>
        <p className="text-center text-sm text-muted-foreground mb-10">
          {mode === "signup" ? "Adults 18+ only. Identity verified before uploading." : "Sign in to your members account."}
        </p>

        <button onClick={google} className="w-full border border-border rounded-sm py-3 text-sm tracking-wider hover:bg-secondary transition mb-4">
          Continue with Google
        </button>
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-border" />
          <span className="text-[10px] tracking-[0.3em] text-muted-foreground uppercase">or</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        <form onSubmit={submit} className="space-y-3">
          <input
            type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full bg-input border border-border rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-primary"
          />
          <input
            type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full bg-input border border-border rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-primary"
          />
          <button disabled={loading} className="w-full gold-gradient text-primary-foreground py-3 text-xs tracking-[0.25em] uppercase rounded-sm hover:opacity-90 transition disabled:opacity-50">
            {loading ? "…" : mode === "signup" ? "Create account" : "Sign in"}
          </button>
        </form>

        <button onClick={() => setMode(mode === "signup" ? "signin" : "signup")} className="block mx-auto mt-6 text-xs tracking-wider text-muted-foreground hover:text-foreground">
          {mode === "signup" ? "Already a member? Sign in" : "New here? Create an account"}
        </button>
      </div>
    </div>
  );
}
