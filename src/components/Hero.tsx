"use client";

import { motion } from "framer-motion";
import { ArrowRight, Play, Star, ShieldCheck, Globe2 } from "lucide-react";
import Link from "next/link";

const VIDEO = "https://videos.pexels.com/video-files/16127307/16127307-uhd_3840_2160_30fps.mp4";
const POSTER = "https://images.pexels.com/videos/16127307/airplane-airplane-wing-clouds-sunset-16127307.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200";

const D = 2.25; // start after loading screen

export default function Hero() {
  return (
    <section className="vignette relative flex min-h-[100svh] flex-col overflow-hidden bg-ink">
      {/* video background */}
      <div className="absolute inset-0">
        <video className="h-full w-full object-cover" src={VIDEO} poster={POSTER} autoPlay muted loop playsInline />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/25 to-ink" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/60 via-transparent to-ink/40" />
      </div>

      {/* content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 pt-32 pb-40 md:px-10">
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: D, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-6 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.4em] text-gold"
        >
          <span className="h-px w-10 bg-gold/70" />
          Premium journeys since 2012
        </motion.p>

        <h1 className="font-display leading-[0.95] text-white">
          <span className="block overflow-hidden">
            <motion.span
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ delay: D + 0.1, duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="block text-[clamp(3.4rem,10vw,8.6rem)] font-medium tracking-[-0.02em]"
            >
              EXPLORE
            </motion.span>
          </span>
          <span className="block overflow-hidden">
            <motion.span
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ delay: D + 0.24, duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="block text-[clamp(3.4rem,10vw,8.6rem)] font-medium tracking-[-0.02em]"
            >
              THE <em className="text-gradient-gold italic">WORLD</em>
            </motion.span>
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: D + 0.5, duration: 0.85 }}
          className="mt-7 max-w-xl text-[15px] leading-relaxed text-white/70 md:text-lg"
        >
          Discover unforgettable destinations, extraordinary experiences, and
          journeys made just for you.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: D + 0.68, duration: 0.85 }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <Link href="/tours"
            className="btn-shine group inline-flex items-center gap-3 rounded-full bg-gold px-9 py-4 text-[15px] font-extrabold text-ink shadow-[0_20px_45px_-12px_rgba(244,185,66,0.55)] transition hover:bg-[#ffce63] active:scale-[0.97]">
            Explore Trips
            <ArrowRight className="h-4.5 w-4.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <Link href="/tours?featured=1"
            className="btn-shine group inline-flex items-center gap-3 rounded-full border border-white/35 px-9 py-4 text-[15px] font-extrabold text-white backdrop-blur-sm transition hover:bg-white hover:text-ink active:scale-[0.97]">
            <Play className="h-4 w-4 fill-current" />
            Book Your Journey
          </Link>
        </motion.div>

        {/* trust chips */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: D + 0.9, duration: 0.85 }}
          className="mt-14 flex flex-wrap items-center gap-x-10 gap-y-4 text-white/80"
        >
          {[
            { icon: Star, text: "4.9/5 traveler rating" },
            { icon: Globe2, text: "50+ countries" },
            { icon: ShieldCheck, text: "ATOL-style protection" },
          ].map((c) => (
            <span key={c.text} className="flex items-center gap-2.5 text-[13px] font-semibold tracking-wide">
              <c.icon className="h-4 w-4 text-gold" /> {c.text}
            </span>
          ))}
        </motion.div>
      </div>

      {/* scroll hint */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: D + 1.3 }}
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2"
      >
        <div className="flex h-12 w-7 items-start justify-center rounded-full border border-white/30 p-2">
          <span className="scroll-hint block h-2.5 w-1 rounded-full bg-gold" />
        </div>
      </motion.div>
    </section>
  );
}
