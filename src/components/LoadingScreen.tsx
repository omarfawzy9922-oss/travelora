"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function LoadingScreen() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDone(true), 2100);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[300] flex flex-col items-center justify-center bg-ink"
          exit={{ y: "-100%", transition: { duration: 0.85, ease: [0.76, 0, 0.24, 1] } }}
        >
          <div className="overflow-hidden">
            <motion.div
              initial="hidden" animate="visible"
              transition={{ staggerChildren: 0.06 }}
              className="flex items-baseline font-display text-[clamp(2.6rem,8vw,5rem)] font-medium tracking-[0.08em] text-white"
            >
              {"TRAVELORA".split("").map((ch, i) => (
                <motion.span
                  key={i}
                  variants={{ hidden: { y: "110%", opacity: 0 }, visible: { y: 0, opacity: 1 } }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className={i >= 6 ? "text-gold" : ""}
                >
                  {ch}
                </motion.span>
              ))}
            </motion.div>
          </div>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.7 }}
            className="mt-3 text-[11px] font-bold uppercase tracking-[0.5em] text-white/50"
          >
            Your journey starts here
          </motion.p>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.4, duration: 1.4, ease: "easeInOut" }}
            className="mt-8 h-px w-48 origin-left bg-gradient-to-r from-transparent via-gold to-transparent"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
