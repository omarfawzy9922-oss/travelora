"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Heart, Menu, X, Plane, User as UserIcon, LayoutDashboard,
  LogOut, ShieldCheck, ChevronDown,
} from "lucide-react";
import { useAuth, useToast } from "./Providers";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/destinations", label: "Destinations" },
  { href: "/tours", label: "Tours" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const [q, setQ] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, favoriteIds } = useAuth();
  const { push } = useToast();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); setSearchOpen(false); setUserMenu(false); }, [pathname]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setUserMenu(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    router.push(`/tours?q=${encodeURIComponent(q.trim())}`);
    setSearchOpen(false);
    setQ("");
  };

  const isAdmin = user?.role === "admin";

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 2.2, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed inset-x-0 top-0 z-[100] transition-all duration-500 ${
          scrolled ? "glass-dark shadow-luxe" : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-[74px] max-w-[1440px] items-center justify-between gap-4 px-5 md:px-10">
          {/* logo */}
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold text-ink shadow-[0_8px_20px_-6px_rgba(244,185,66,0.7)] transition-transform duration-500 group-hover:rotate-[20deg]">
              <Plane className="h-5 w-5" />
            </span>
            <span className="font-display text-[22px] font-semibold tracking-[0.14em] text-white">
              TRAVEL<span className="text-gold">ORA</span>
            </span>
          </Link>

          {/* desktop links */}
          <nav className="hidden items-center gap-8 lg:flex">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`link-sweep text-[13px] font-bold uppercase tracking-[0.16em] text-white/85 transition hover:text-white ${
                  pathname === l.href ? "active text-white" : ""
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* right actions */}
          <div className="flex items-center gap-1.5 md:gap-2">
            <button
              onClick={() => setSearchOpen((s) => !s)}
              aria-label="Search"
              className="flex h-10 w-10 items-center justify-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            <Link href="/favorites" aria-label="Favorites"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white">
              <Heart className="h-[18px] w-[18px]" />
              {favoriteIds.size > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-extrabold text-ink">
                  {favoriteIds.size}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setUserMenu((s) => !s)}
                  className="flex items-center gap-2 rounded-full border border-white/20 py-1.5 pl-1.5 pr-3 text-white transition hover:bg-white/10"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-[13px] font-extrabold text-ink">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden max-w-[90px] truncate text-[13px] font-bold md:block">{user.name.split(" ")[0]}</span>
                  <ChevronDown className={`h-3.5 w-3.5 text-white/60 transition-transform ${userMenu ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {userMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      transition={{ duration: 0.22 }}
                      className="absolute right-0 top-[calc(100%+10px)] w-56 overflow-hidden rounded-2xl bg-white shadow-luxe"
                    >
                      <div className="border-b border-slate-100 px-5 py-4">
                        <p className="truncate text-sm font-extrabold text-ink">{user.name}</p>
                        <p className="truncate text-xs text-slate-400">{user.email}</p>
                      </div>
                      <div className="p-2">
                        {[
                          { href: "/dashboard", label: "My Dashboard", icon: LayoutDashboard },
                          { href: "/favorites", label: "Favorites", icon: Heart },
                          ...(isAdmin ? [{ href: "/admin", label: "Admin Panel", icon: ShieldCheck }] : []),
                        ].map((i) => (
                          <Link key={i.href} href={i.href}
                            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-cream hover:text-ink">
                            <i.icon className="h-4 w-4 text-primary" /> {i.label}
                          </Link>
                        ))}
                        <button
                          onClick={async () => { await logout(); push("info", "You have been signed out."); router.push("/"); }}
                          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rose-500 transition hover:bg-rose-50"
                        >
                          <LogOut className="h-4 w-4" /> Sign out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                href="/login"
                className="btn-shine hidden items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-[13px] font-bold text-white backdrop-blur transition hover:bg-gold hover:text-ink sm:inline-flex"
              >
                <UserIcon className="h-4 w-4" /> Sign in
              </Link>
            )}

            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Menu"
              className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/10 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* expanding search bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="glass-dark overflow-hidden border-t border-white/10"
            >
              <form onSubmit={submitSearch} className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-4">
                <Search className="h-5 w-5 shrink-0 text-gold" />
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search destinations, tours, countries…"
                  className="w-full bg-transparent text-[15px] text-white outline-none placeholder:text-white/45"
                />
                <button type="submit" className="btn-shine rounded-full bg-gold px-6 py-2 text-[13px] font-extrabold text-ink transition hover:bg-[#ffce63]">
                  Search
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[160] flex flex-col bg-ink lg:hidden"
          >
            <div className="flex h-[74px] items-center justify-between px-5">
              <span className="font-display text-xl font-semibold tracking-[0.14em] text-white">
                TRAVEL<span className="text-gold">ORA</span>
              </span>
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-1 flex-col justify-center gap-1 px-8">
              {LINKS.map((l, i) => (
                <motion.div key={l.href}
                  initial={{ opacity: 0, x: -32 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 + i * 0.07, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}>
                  <Link href={l.href}
                    className={`group flex items-baseline gap-4 border-b border-white/8 py-4 ${
                      pathname === l.href ? "text-gold" : "text-white"
                    }`}>
                    <span className="text-[11px] font-bold tracking-widest text-white/30">0{i + 1}</span>
                    <span className="font-display text-4xl font-medium transition group-hover:translate-x-2 duration-300">{l.label}</span>
                  </Link>
                </motion.div>
              ))}
            </nav>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
              className="px-8 pb-10">
              {user ? (
                <Link href="/dashboard" className="btn-shine flex items-center justify-center gap-2 rounded-full bg-gold py-4 font-extrabold text-ink">
                  <LayoutDashboard className="h-4 w-4" /> My Dashboard
                </Link>
              ) : (
                <Link href="/login" className="btn-shine flex items-center justify-center gap-2 rounded-full bg-gold py-4 font-extrabold text-ink">
                  <UserIcon className="h-4 w-4" /> Sign in
                </Link>
              )}
              <p className="mt-5 text-center text-xs tracking-[0.25em] text-white/40">EXPLORE THE WORLD WITH US</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
