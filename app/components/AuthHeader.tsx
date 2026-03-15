"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/app/lib/supabase/client";

export function AuthHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) =>
      setUser(session?.user ?? null),
    );
    return () => subscription.unsubscribe();
  }, []);

  const isAuthPage = pathname === "/login" || pathname === "/signup";

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="fixed left-0 right-0 top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
        <Link
          href="/"
          className="text-sm font-semibold text-[#7C3AED] hover:text-[#6D28D9]"
        >
          Course Library
        </Link>
        <nav className="flex items-center gap-4">
          {user ? (
            <>
              <span className="max-w-[160px] truncate text-sm text-gray-600">
                {user.email}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                Sign out
              </button>
            </>
          ) : isAuthPage ? (
            <>
              {pathname === "/login" && (
                <Link
                  href="/signup"
                  className="text-sm font-medium text-[#7C3AED] hover:underline"
                >
                  Sign up
                </Link>
              )}
              {pathname === "/signup" && (
                <Link
                  href="/login"
                  className="text-sm font-medium text-[#7C3AED] hover:underline"
                >
                  Sign in
                </Link>
              )}
            </>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
