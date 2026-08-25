"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, MapPin, Quote } from "lucide-react";
import { fmtMoney, fmtDate, type Destination, type Review } from "@/services/api";
import { Stars } from "./ui";

/* ═══ Destination card ═══ */
export function DestinationCard({ d, index = 0, tall = false }: { d: Destination; index?: number; tall?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 44 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.75, delay: (index % 4) * 0.08, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link
        href={`/tours?destinationId=${d.id}`}
        className={`img-card group relative block overflow-hidden rounded-[26px] shadow-card transition-shadow duration-500 hover:shadow-luxe ${tall ? "h-[440px]" : "h-[330px]"}`}
      >
        <img src={d.image} alt={d.name} className="h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-transparent" />

        <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-extrabold text-ink backdrop-blur">
          <span className="text-gold">★</span> {d.rating.toFixed(1)}
        </div>

        <span className="absolute right-4 top-4 flex h-11 w-11 translate-y-2 items-center justify-center rounded-full bg-gold text-ink opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-5 w-5" />
        </span>

        <div className="absolute inset-x-0 bottom-0 p-6 text-white">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-white/65">
            <MapPin className="h-3.5 w-3.5 text-gold" /> {d.country}
          </p>
          <h3 className="mt-1.5 font-display text-[30px] font-medium leading-none">{d.name}</h3>
          <div className="mt-3 flex items-center justify-between border-t border-white/20 pt-3.5 text-[13px]">
            <span className="font-semibold text-white/75">{d.toursCount} tour{d.toursCount === 1 ? "" : "s"}</span>
            <span className="font-bold text-gold">from {fmtMoney(d.startingPrice)}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/* ═══ Review card ═══ */
export function ReviewCard({ r }: { r: Review }) {
  return (
    <div className="flex h-full flex-col rounded-[26px] border border-slate-100 bg-white p-7 shadow-card">
      <div className="mb-4 flex items-center justify-between">
        <Stars rating={r.rating} size={15} />
        <Quote className="h-7 w-7 text-gold/60" />
      </div>
      <p className="flex-1 text-[14px] leading-relaxed text-slate-600">“{r.comment}”</p>
      <div className="mt-6 flex items-center gap-3.5 border-t border-slate-100 pt-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary font-display text-lg font-semibold text-white">
          {r.userName.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-extrabold text-ink">{r.userName}</p>
          <p className="truncate text-xs text-slate-400">
            {r.tourTitle ? `${r.tourTitle} · ` : ""}{fmtDate(r.createdAt)}
          </p>
        </div>
      </div>
    </div>
  );
}
