"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LayoutDashboard, Map, CalendarHeart, Users, Plane, LogOut, Globe } from "lucide-react";
import { useAuth, useToast } from "./Providers";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/tours", label: "Tours", icon: Map },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarHeart },
  { href: "/admin/users", label: "Users", icon: Users },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { push } = useToast();

  return (
    <>
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[250px] flex-col bg-ink text-white lg:flex">
        <Link href="/admin" className="flex h-[76px] items-center gap-2.5 border-b border-white/10 px-6">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold text-ink"><Plane className="h-4.5 w-4.5" /></span>
          <span className="font-display text-lg font-semibold tracking-[0.14em]">TRAVEL<span className="text-gold">ORA</span></span>
        </Link>
        <p className="px-6 pt-6 text-[10px] font-extrabold uppercase tracking-[0.3em] text-white/30">Management</p>
        <nav className="mt-3 flex-1 space-y-1 px-3">
          {LINKS.map((l) => {
            const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href}
                className={`relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${
                  active ? "text-ink" : "text-white/55 hover:bg-white/8 hover:text-white"
                }`}>
                {active && <motion.span layoutId="admin-nav" className="absolute inset-0 rounded-xl bg-gold" transition={{ type: "spring", stiffness: 350, damping: 32 }} />}
                <l.icon className="relative z-10 h-4.5 w-4.5" />
                <span className="relative z-10">{l.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-4">
          <div className="mb-3 flex items-center gap-3 px-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-sm font-extrabold">{user?.name?.charAt(0)}</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{user?.name}</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-gold">Administrator</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/" className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/8 py-2.5 text-xs font-bold text-white/70 transition hover:bg-white/15">
              <Globe className="h-3.5 w-3.5" /> Site
            </Link>
            <button onClick={async () => { await logout(); push("info", "Signed out."); router.push("/login"); }}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/8 py-2.5 text-xs font-bold text-rose-300 transition hover:bg-rose-500/20">
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* mobile top nav */}
      <div className="sticky top-0 z-40 flex items-center gap-1.5 overflow-x-auto bg-ink px-3 py-3 lg:hidden">
        <span className="mr-2 flex items-center gap-2 font-display text-base font-semibold text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold text-ink"><Plane className="h-4 w-4" /></span>
          Admin
        </span>
        {LINKS.map((l) => {
          const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
          return (
            <Link key={l.href} href={l.href}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                active ? "bg-gold text-ink" : "text-white/60 hover:bg-white/10"
              }`}>
              <l.icon className="h-3.5 w-3.5" /> {l.label}
            </Link>
          );
        })}
        <Link href="/" className="ml-auto flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-white/70">
          <Globe className="h-3.5 w-3.5" /> Site
        </Link>
      </div>
    </>
  );
}
