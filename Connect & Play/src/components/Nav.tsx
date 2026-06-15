import { Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";
import { SITE_NAME } from "@/lib/brand";

export function Nav() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) { setIsAdmin(false); return; }
    supabase.from("profiles").select("is_admin").eq("id", user.id).maybeSingle()
      .then(({ data }) => setIsAdmin(data?.is_admin === true))
      .catch(() => setIsAdmin(false));
  }, [user]);

  const signOut = async () => {
    await supabase.auth.signOut();
    router.navigate({ to: "/" });
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-background/80 border-b border-border">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        <Link to="/" className="font-display text-2xl text-gold-gradient">{SITE_NAME}</Link>
        <nav className="hidden md:flex gap-8 text-xs tracking-[0.2em] uppercase text-muted-foreground">
          <Link to="/browse" className="hover:text-primary transition">Browse</Link>
          <Link to="/premium" className="hover:text-primary transition">Premium</Link>
          {user && <Link to="/dashboard" className="hover:text-primary transition">Studio</Link>}
          {isAdmin && <Link to="/admin" className="hover:text-primary transition">Admin</Link>}
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link to="/upload" className="hidden sm:inline-block text-xs tracking-widest uppercase px-4 py-2 border border-primary/50 text-primary rounded-sm hover:bg-primary/10 transition">
                Upload
              </Link>
              <button onClick={signOut} className="text-xs tracking-widest uppercase text-muted-foreground hover:text-foreground transition">
                Sign out
              </button>
            </>
          ) : (
            <Link to="/auth" className="text-xs tracking-widest uppercase gold-gradient text-primary-foreground px-5 py-2 rounded-sm hover:opacity-90 transition">
              Enter
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
