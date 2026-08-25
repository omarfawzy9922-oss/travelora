"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, animate, AnimatePresence } from "framer-motion";
import { Star, ChevronDown, X, Compass, Loader2 } from "lucide-react";
import Link from "next/link";

/* ═══ Reveal — scroll-triggered animation wrapper ═══ */
export function Reveal({
  children, delay = 0, y = 36, x = 0, once = true, className = "",
}: { children: ReactNode; delay?: number; y?: number; x?: number; once?: boolean; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once, margin: "-60px" }}
      transition={{ duration: 0.85, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ═══ Section title — editorial kicker + display heading ═══ */
export function SectionTitle({
  kicker, title, italic, sub, align = "center", dark = false,
}: { kicker: string; title: string; italic?: string; sub?: string; align?: "center" | "left"; dark?: boolean }) {
  return (
    <div className={`mb-12 md:mb-16 ${align === "center" ? "text-center" : "text-left"}`}>
      <Reveal>
        <span
          className={`mb-4 inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.32em] ${
            dark ? "text-gold" : "text-primary"
          }`}
        >
          <span className={`h-px w-8 ${dark ? "bg-gold/60" : "bg-primary/40"}`} />
          {kicker}
          {align === "center" && <span className={`h-px w-8 ${dark ? "bg-gold/60" : "bg-primary/40"}`} />}
        </span>
      </Reveal>
      <Reveal delay={0.08}>
        <h2
          className={`font-display text-[clamp(2rem,4.6vw,3.6rem)] font-medium leading-[1.06] tracking-[-0.01em] ${
            dark ? "text-white" : "text-ink"
          }`}
        >
          {title}{" "}
          {italic && <em className={`italic ${dark ? "text-gradient-gold" : "text-primary"}`}>{italic}</em>}
        </h2>
      </Reveal>
      {sub && (
        <Reveal delay={0.16}>
          <p className={`mt-5 max-w-xl text-[15px] leading-relaxed ${align === "center" ? "mx-auto" : ""} ${dark ? "text-white/60" : "text-slate-500"}`}>
            {sub}
          </p>
        </Reveal>
      )}
    </div>
  );
}

/* ═══ Buttons ═══ */
export function Button({
  children, href, variant = "primary", size = "md", className = "", onClick, type = "button", disabled = false,
}: {
  children: ReactNode; href?: string; variant?: "primary" | "gold" | "outline" | "outlineLight" | "ghost";
  size?: "sm" | "md" | "lg"; className?: string; onClick?: () => void; type?: "button" | "submit"; disabled?: boolean;
}) {
  const sizes = {
    sm: "px-5 py-2.5 text-[13px]",
    md: "px-7 py-3.5 text-sm",
    lg: "px-9 py-4 text-[15px]",
  };
  const variants = {
    primary: "bg-primary text-white hover:bg-ink shadow-[0_14px_34px_-10px_rgba(11,61,145,0.55)]",
    gold: "bg-gold text-ink hover:bg-[#ffce63] shadow-[0_14px_34px_-10px_rgba(244,185,66,0.6)]",
    outline: "border-2 border-ink/15 text-ink hover:border-ink hover:bg-ink hover:text-white",
    outlineLight: "border border-white/35 text-white hover:bg-white hover:text-ink backdrop-blur-sm",
    ghost: "text-ink hover:bg-ink/5",
  };
  const cls = `btn-shine group inline-flex items-center justify-center gap-2.5 rounded-full font-bold tracking-wide transition-all duration-300 active:scale-[0.97] disabled:opacity-60 disabled:pointer-events-none ${sizes[size]} ${variants[variant]} ${className}`;
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button type={type} onClick={onClick} disabled={disabled} className={cls}>{children}</button>;
}

/* ═══ Stars ═══ */
export function Stars({ rating, size = 14, className = "" }: { rating: number; size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          size={size}
          className={i < Math.round(rating) ? "fill-gold text-gold" : "fill-slate-200 text-slate-200"}
        />
      ))}
    </span>
  );
}

/* ═══ Spinner / loader ═══ */
export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-slate-400">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="text-sm font-medium tracking-wide">{label}</p>
    </div>
  );
}

export function CardSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-3xl bg-white shadow-card">
          <div className="skeleton h-60 w-full" />
          <div className="space-y-3 p-5">
            <div className="skeleton h-4 w-2/3 rounded-full" />
            <div className="skeleton h-3 w-full rounded-full" />
            <div className="skeleton h-3 w-1/2 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ═══ Empty state ═══ */
export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-4 rounded-3xl border-2 border-dashed border-slate-200 bg-white/60 px-6 py-16 text-center"
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/5 text-primary">
        <Compass className="h-7 w-7" />
      </span>
      <h3 className="font-display text-2xl text-ink">{title}</h3>
      {text && <p className="max-w-sm text-sm text-slate-500">{text}</p>}
      {action}
    </motion.div>
  );
}

/* ═══ Modal ═══ */
export function Modal({ open, onClose, children, wide = false }: { open: boolean; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[150] flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 42, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ type: "spring", damping: 26, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative max-h-[88vh] w-full overflow-y-auto rounded-3xl bg-white p-7 shadow-luxe md:p-9 ${wide ? "max-w-3xl" : "max-w-lg"}`}
          >
            <button onClick={onClose} aria-label="Close"
              className="absolute right-5 top-5 rounded-full bg-slate-100 p-2 text-slate-500 transition hover:bg-ink hover:text-white">
              <X className="h-4 w-4" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ═══ Animated counter ═══ */
export function Counter({ to, suffix = "", duration = 2 }: { to: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setVal(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, to, duration]);
  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
}

/* ═══ Booking status pill ═══ */
export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    confirmed: "bg-emerald-100 text-emerald-700",
    completed: "bg-sky/15 text-primary",
    cancelled: "bg-rose-100 text-rose-600",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${map[status] ?? "bg-slate-100 text-slate-600"}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

/* ═══ FAQ accordion ═══ */
export function FAQ({ items, dark = false }: { items: { q: string; a: string }[]; dark?: boolean }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-3.5">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <Reveal key={i} delay={i * 0.05}>
            <div className={`overflow-hidden rounded-2xl transition-colors duration-300 ${
              dark ? "bg-white/[0.06] border border-white/10" : "bg-white shadow-card"
            }`}>
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
              >
                <span className={`text-[15px] font-bold ${dark ? "text-white" : "text-ink"}`}>{f.q}</span>
                <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.35 }}
                  className={`shrink-0 rounded-full p-1.5 ${dark ? "bg-gold/15 text-gold" : "bg-primary/10 text-primary"}`}>
                  <ChevronDown className="h-4 w-4" />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <p className={`px-6 pb-5 text-sm leading-relaxed ${dark ? "text-white/65" : "text-slate-500"}`}>{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

/* ═══ Form field ═══ */
export function Field({
  label, error, children,
}: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-xs font-semibold text-rose-500">{error}</span>}
    </label>
  );
}
