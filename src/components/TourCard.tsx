"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Clock, Heart, ArrowRight, Users } from "lucide-react";
import { fmtMoney, type Tour } from "@/services/api";
import { Stars } from "./ui";
import { useAuth, useToast } from "./Providers";
import { useRouter } from "next/navigation";

export default function TourCard({ tour, index = 0 }: { tour: Tour; index?: number }) {
  const { user, favoriteIds, toggleFavorite } = useAuth();
  const { push } = useToast();
  const router = useRouter();
  const fav = favoriteIds.has(tour.id);

  const onFav = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      push("info", "Please sign in to save favorites.");
      router.push("/login");
      return;
    }
    try {
      const added = await toggleFavorite(tour.id);
      push("success", added ? "Saved to your favorites." : "Removed from favorites.");
    } catch {
      push("error", "Could not update favorites.");
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, delay: (index % 3) * 0.1, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -8 }}
      className="img-card group relative flex flex-col overflow-hidden rounded-[26px] bg-white shadow-card transition-shadow duration-500 hover:shadow-luxe"
    >
      {/* image */}
      <Link href={`/tour/${tour.id}`} className="relative block h-60 overflow-hidden">
        <img src={tour.image} alt={tour.title} className="h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent opacity-70" />

        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink backdrop-blur">
          {tour.category}
        </span>

        <button
          onClick={onFav}
          aria-label="Save to favorites"
          className={`absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full backdrop-blur transition-all duration-300 active:scale-90 ${
            fav ? "bg-rose-500 text-white" : "bg-white/85 text-ink hover:bg-white"
          }`}
        >
          <motion.span animate={fav ? { scale: [1, 1.35, 1] } : {}} transition={{ duration: 0.4 }}>
            <Heart className={`h-[17px] w-[17px] ${fav ? "fill-current" : ""}`} />
          </motion.span>
        </button>

        {tour.availableSeats <= 10 && (
          <span className="absolute bottom-4 left-4 rounded-full bg-rose-500/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white backdrop-blur">
            Only {tour.availableSeats} seats left
          </span>
        )}
      </Link>

      {/* body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1.5 font-semibold">
            <MapPin className="h-3.5 w-3.5 text-primary" />
            {tour.destinationName || tour.country}
          </span>
          <span className="flex items-center gap-1.5 font-semibold">
            <Clock className="h-3.5 w-3.5 text-primary" />
            {tour.durationDays} days
          </span>
        </div>

        <Link href={`/tour/${tour.id}`}>
          <h3 className="font-display text-[21px] font-semibold leading-snug text-ink transition-colors group-hover:text-primary">
            {tour.title}
          </h3>
        </Link>

        <div className="mt-2 flex items-center gap-2">
          <Stars rating={tour.rating} />
          <span className="text-xs font-bold text-ink">{tour.rating.toFixed(1)}</span>
          <span className="text-xs text-slate-400">({tour.reviewsCount} reviews)</span>
        </div>

        <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-slate-500">{tour.description}</p>

        <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Users className="h-3.5 w-3.5 text-primary" /> Up to {tour.availableSeats} travelers
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">From</p>
            <p className="font-display text-[26px] font-semibold leading-none text-ink">
              {fmtMoney(tour.price)}
              <span className="ml-1 font-sans text-[11px] font-medium text-slate-400">/ person</span>
            </p>
          </div>
          <Link
            href={`/tour/${tour.id}`}
            className="btn-shine flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[12px] font-extrabold text-white transition-all hover:bg-ink"
          >
            View Details <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
