"use client";

import { useState } from "react";
import Link from "next/link";
import { Plane, MapPin, Phone, Mail, Send } from "lucide-react";
import { api } from "@/services/api";
import { useToast } from "./Providers";

/* brand icons (removed from lucide) — inline SVG set */
const makeIcon = (path: string) =>
  function BrandIcon({ className = "" }: { className?: string }) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
        <path d={path} />
      </svg>
    );
  };
const Instagram = makeIcon("M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.2-1.8a1 1 0 1 0 0 2 1 1 0 0 0 0-2z");
const XTwitter = makeIcon("M4 3h4.6l4.1 5.9L17.9 3H21l-6.7 8.2L21.5 21h-4.6l-4.5-6.4L6.8 21H3.5l7.2-8.7L4 3z");
const Youtube = makeIcon("M2.5 7.5A3.5 3.5 0 0 1 6 4h12a3.5 3.5 0 0 1 3.5 3.5v9A3.5 3.5 0 0 1 18 20H6a3.5 3.5 0 0 1-3.5-3.5v-9zM10 9l5.2 3L10 15V9z");
const Facebook = makeIcon("M14 8h3V5h-3a4 4 0 0 0-4 4v2H7v3h3v7h3v-7h3l1-3h-4V9a1 1 0 0 1 1-1z");

export default function Footer() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const { push } = useToast();

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await api.post("/newsletter", { email });
      push("success", "Welcome aboard! Check your inbox for a special gift.");
      setEmail("");
    } catch (err: unknown) {
      push("error", (err as { friendlyMessage?: string }).friendlyMessage || "Could not subscribe.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[130%] -translate-x-1/2 rounded-[100%] bg-primary/25 blur-[120px]" />

      <div className="relative mx-auto max-w-[1440px] px-5 pb-10 pt-20 md:px-10">
        {/* newsletter band */}
        <div className="mb-16 flex flex-col items-start justify-between gap-8 rounded-3xl border border-white/10 bg-white/[0.04] p-8 md:flex-row md:items-center md:p-12">
          <div className="max-w-md">
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-gold">Stay inspired</p>
            <h3 className="mt-3 font-display text-3xl font-medium leading-tight md:text-4xl">
              Deals &amp; stories from <em className="text-gradient-gold italic">around the world</em>
            </h3>
          </div>
          <form onSubmit={subscribe} className="flex w-full max-w-md items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] p-1.5 backdrop-blur">
            <Mail className="ml-3 h-4 w-4 shrink-0 text-white/50" />
            <input
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/40"
            />
            <button disabled={busy} className="btn-shine flex shrink-0 items-center gap-2 rounded-full bg-gold px-6 py-3 text-[13px] font-extrabold text-ink transition hover:bg-[#ffce63] disabled:opacity-60">
              {busy ? "…" : <>Subscribe <Send className="h-3.5 w-3.5" /></>}
            </button>
          </form>
        </div>

        {/* columns */}
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold text-ink">
                <Plane className="h-5 w-5" />
              </span>
              <span className="font-display text-[22px] font-semibold tracking-[0.14em]">
                TRAVEL<span className="text-gold">ORA</span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">
              Crafting unforgettable journeys since 2012. Luxury escapes, wild adventures and honeymoons designed around you — across 50+ countries.
            </p>
            <div className="mt-6 flex gap-2.5">
              {[Instagram, XTwitter, Youtube, Facebook].map((I, i) => (
                <a key={i} href="#" aria-label="social"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 text-white/70 transition hover:border-gold hover:bg-gold hover:text-ink">
                  <I className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-5 text-[11px] font-bold uppercase tracking-[0.3em] text-white/40">Explore</h4>
            <ul className="space-y-3 text-sm">
              {[["/", "Home"], ["/destinations", "Destinations"], ["/tours", "Tour Packages"], ["/about", "About Us"], ["/favorites", "Favorites"], ["/contact", "Contact"]].map(([h, l]) => (
                <li key={h}>
                  <Link href={h} className="text-white/65 transition hover:pl-1.5 hover:text-gold">{l}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-5 text-[11px] font-bold uppercase tracking-[0.3em] text-white/40">Top Destinations</h4>
            <ul className="space-y-3 text-sm">
              {["Egypt", "Dubai", "Maldives", "Paris", "Switzerland", "Bali"].map((d) => (
                <li key={d}>
                  <Link href={`/tours?q=${encodeURIComponent(d)}`} className="text-white/65 transition hover:pl-1.5 hover:text-gold">{d}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-5 text-[11px] font-bold uppercase tracking-[0.3em] text-white/40">Contact</h4>
            <ul className="space-y-4 text-sm text-white/65">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                Nile City Towers, Corniche El Nil,<br />Cairo, Egypt
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-gold" /> +20 100 200 3000
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-gold" /> hello@travelora.com
              </li>
            </ul>
            <p className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs leading-relaxed text-white/50">
              24/7 traveler support — wherever you are on the planet.
            </p>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 text-xs text-white/40 md:flex-row">
          <p>© {new Date().getFullYear()} TRAVELORA. All rights reserved. Crafted for explorers.</p>
          <div className="flex gap-6">
            <a href="#" className="transition hover:text-white">Privacy Policy</a>
            <a href="#" className="transition hover:text-white">Terms of Service</a>
            <a href="#" className="transition hover:text-white">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
