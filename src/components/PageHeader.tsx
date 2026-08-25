"use client";

import { motion } from "framer-motion";

export default function PageHeader({
  kicker, title, italic, sub, image,
}: { kicker: string; title: string; italic?: string; sub?: string; image: string }) {
  return (
    <header className="relative overflow-hidden bg-ink pb-20 pt-40 md:pb-28 md:pt-48">
      <motion.img
        initial={{ scale: 1.15, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.4 }}
        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
        src={image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/40" />
      <div className="relative mx-auto max-w-[1440px] px-5 md:px-10">
        <motion.p
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.7 }}
          className="mb-4 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.35em] text-gold"
        >
          <span className="h-px w-9 bg-gold/70" /> {kicker}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-[clamp(2.6rem,6vw,4.8rem)] font-medium leading-[1.02] text-white"
        >
          {title} {italic && <em className="text-gradient-gold italic">{italic}</em>}
        </motion.h1>
        {sub && (
          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.7 }}
            className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/65"
          >
            {sub}
          </motion.p>
        )}
      </div>
    </header>
  );
}
