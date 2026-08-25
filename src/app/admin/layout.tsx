"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth, useToast } from "@/components/Providers";
import AdminSidebar from "@/components/AdminSidebar";
import { Spinner } from "@/components/ui";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { push } = useToast();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        push("info", "Please sign in with an admin account.");
        router.push("/login?next=/admin");
      } else if (user.role !== "admin") {
        push("error", "This area is restricted to administrators.");
        router.push("/dashboard");
      }
    }
  }, [loading, user]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading || !user || user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <Spinner label="Verifying admin access…" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <AdminSidebar />
      <main className="lg:pl-[250px]">
        <div className="mx-auto max-w-[1500px] p-5 md:p-9">{children}</div>
      </main>
    </div>
  );
}
