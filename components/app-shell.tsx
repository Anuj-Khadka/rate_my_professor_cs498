"use client";

import Link from "next/link";
import { ReactNode } from "react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/components/auth-provider";
import { useToast } from "@/components/toast-provider";

export function AppShell({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const { showToast } = useToast();

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast("Logged out successfully");
    } catch {
      showToast("Failed to log out", "error");
    }
  };

  return (
    <div className="min-h-screen">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between p-4">
          <Link href="/" className="text-xl font-bold text-gray-900">
            CampusRate
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/professors">Professors</Link>
            {user && <Link href="/me">My Reviews</Link>}
            {!loading && !user && <Link href="/login">Login</Link>}
            {!loading && !user && <Link href="/signup">Signup</Link>}
            {!loading && user && (
              <button onClick={handleSignOut} className="rounded border px-3 py-1 hover:bg-gray-100">
                Logout
              </button>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4">{children}</main>
    </div>
  );
}