
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getSupabaseClient, isSupabaseConfigured } from "../lib/supabase";

export default function AuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const supabase = getSupabaseClient();
    let active = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      const hasSession = !error && !!data.session;
      setAuthenticated(hasSession);
      setChecking(false);

      if (!hasSession && pathname !== "/login") {
        router.replace("/login");
      }
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      const hasSession = !!session;
      setAuthenticated(hasSession);

      if (!hasSession && pathname !== "/login") {
        router.replace("/login");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [pathname, router]);

  if (!isSupabaseConfigured) {
    return (
      <div role="status" className="min-h-screen flex items-center justify-center bg-[#080d1a] px-6 text-center text-white">
        Authentication is not configured for this deployment.
      </div>
    );
  }

  const shouldHide =
    pathname !== "/login" && (checking || !authenticated);

  return (
    <>
      <div hidden={shouldHide}>{children}</div>

      {shouldHide && (
        <div className="min-h-screen flex items-center justify-center bg-[#080d1a] text-white">
          Checking authentication...
        </div>
      )}
    </>
  );
}
