"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import {
  Search, Compass, ShieldCheck, Headset, BadgePercent, ArrowRight,
} from "lucide-react";
import "swiper/css";
import "swiper/css/pagination";
import { api, type Destination, type Tour, type Review as ReviewT } from "@/services/api";
import { SectionTitle, Reveal, Counter, Button, CardSkeleton } from "./ui";
import { DestinationCard, ReviewCard } from "./Cards";
import TourCard from "./TourCard";
import HeroSlider from "./HeroSlider";
import { useRef } from "react";

/* ═══ scrolling marquee of destinations ═══ */
export function Marquee() {
  const words = ["Egypt", "Dubai", "Maldives", "Paris", "Switzerland", "Bali", "Cappadocia", "Santorini", "Tokyo", "Marrakech"];
  const row = [...words, ...words];
  return (
    <div className="overflow-hidden border-y border-ink/8 bg-white py-5">
      <div className="animate-marquee flex w-max items-center gap-10">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-xl italic text-ink/70">
            {w} <span className="text-gold">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ═══ animated stats ═══ */
export function StatsStrip() {
  const [stats, setStats] = useState({ destinations: 100, tours: 250, travelers: 5000, countries: 50 });
  useEffect(() => {
    api.get("/stats").then((r) => setStats(r.data)).catch(() => {});
  }, []);
  const items = [
    { value: stats.destinations, suffix: "+", label: "Destinations" },
    { value: stats.travelers, suffix: "+", label: "Happy Travelers" },
    { value: stats.tours, suffix: "+", label: "Tour Packages" },
    { value: stats.countries, suffix: "+", label: "Countries" },
  ];
  return (
    <section className="relative z-20 -mt-24 px-5 md:px-10">
      <Reveal className="mx-auto max-w-[1200px]">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[28px] bg-slate-100 shadow-luxe lg:grid-cols-4">
          {items.map((it) => (
            <div key={it.label} className="flex flex-col items-center bg-white px-6 py-9 text-center">
              <span className="font-display text-[clamp(2.2rem,4vw,3.2rem)] font-semibold leading-none text-ink">
                <Counter to={it.value} suffix={it.suffix} />
              </span>
              <span className="mt-2.5 text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400">{it.label}</span>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

/* ═══ featured destinations slider ═══ */
export function ShowcaseSlider() {
  return (
    <section className="py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <SectionTitle
          kicker="Curated for you"
          title="Journeys that"
          italic="inspire"
          sub="Handpicked escapes from our travel designers — swipe through the destinations our travelers love most."
        />
        <Reveal>
          <HeroSlider />
        </Reveal>
      </div>
    </section>
  );
}

/* ═══ popular destinations grid ═══ */
export function DestinationsSection() {
  const [dests, setDests] = useState<Destination[] | null>(null);
  useEffect(() => {
    api.get("/destinations").then((r) => setDests(r.data.destinations)).catch(() => setDests([]));
  }, []);

  return (
    <section className="relative bg-white py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle
            align="left"
            kicker="Where next?"
            title="Popular"
            italic="destinations"
            sub="From ancient wonders to island hideaways — explore the places everyone is talking about."
          />
          <Reveal delay={0.15}>
            <Button href="/destinations" variant="outline" className="mb-14">
              All Destinations <ArrowRight className="h-4 w-4" />
            </Button>
          </Reveal>
        </div>
        {!dests ? (
          <CardSkeleton count={6} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {dests.slice(0, 8).map((d, i) => (
              <DestinationCard key={d.id} d={d} index={i} tall={i % 4 === 0 || i % 4 === 3} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ═══ featured tours + category filter + search ═══ */
const TABS = ["all", "adventure", "family", "honeymoon", "luxury", "budget"];

export function FeaturedTours() {
  const [tours, setTours] = useState<Tour[] | null>(null);
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    const t = tab === "all" ? {} : { category: tab };
    api.get("/tours", { params: { ...t, limit: 9, sort: "popular" } })
      .then((r) => setTours(r.data.tours))
      .catch(() => setTours([]));
  }, [tab]);

  return (
    <section className="py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <SectionTitle
          kicker="Signature trips"
          title="Featured"
          italic="tours"
          sub="Our most-loved itineraries — crafted, tested and refined by TRAVELORA travel designers."
        />

        {/* filter bar */}
        <Reveal className="mb-12 flex flex-col items-center justify-between gap-5 lg:flex-row">
          <div className="flex flex-wrap justify-center gap-2">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`relative rounded-full px-5 py-2.5 text-[12px] font-extrabold uppercase tracking-wider transition-all duration-300 ${
                  tab === t ? "text-white" : "text-slate-500 hover:text-ink"
                }`}
              >
                {tab === t && (
                  <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                <span className="relative z-10">{t}</span>
              </button>
            ))}
          </div>
          <form action="/tours" className="relative w-full max-w-xs">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              name="q"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search trips…"
              className="field-input rounded-full !pl-11"
            />
          </form>
        </Reveal>

        {!tours ? (
          <CardSkeleton count={6} />
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {tours.slice(0, 6).map((t, i) => <TourCard key={t.id} tour={t} index={i} />)}
          </div>
        )}

        <Reveal className="mt-14 text-center">
          <Button href="/tours" variant="gold" size="lg">
            View All Tours <ArrowRight className="h-4 w-4" />
          </Button>
        </Reveal>
      </div>
    </section>
  );
}

/* ═══ why choose us — dark parallax band ═══ */
export function WhyUs() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  const feats = [
    { icon: BadgePercent, title: "Best Price Guarantee", text: "Find it cheaper within 24h and we refund the difference — plus 5% off your next trip." },
    { icon: Compass, title: "Expert Local Guides", text: "Hand-picked, licensed guides who turn sightseeing into storytelling." },
    { icon: Headset, title: "24/7 Human Support", text: "Real travel experts on call, wherever in the world you roam." },
    { icon: ShieldCheck, title: "Flexible Cancellation", text: "Plans change. Cancel up to 14 days before departure, no questions asked." },
  ];

  return (
    <section ref={ref} className="relative overflow-hidden bg-ink py-24 md:py-32">
      <motion.img
        style={{ y }}
        src="https://images.pexels.com/photos/15532995/pexels-photo-15532995.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600"
        alt="Santorini"
        className="pointer-events-none absolute right-[-10%] top-0 h-[120%] w-[60%] object-cover opacity-25 [mask-image:linear-gradient(to_left,black_55%,transparent)]"
      />
      <div className="relative mx-auto max-w-[1440px] px-5 md:px-10">
        <SectionTitle
          dark align="left"
          kicker="The Travelora difference"
          title="Why travelers"
          italic="choose us"
        />
        <div className="grid gap-6 md:grid-cols-2 xl:max-w-3xl">
          {feats.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.08}>
              <div className="group h-full rounded-3xl border border-white/10 bg-white/[0.05] p-7 backdrop-blur-sm transition-all duration-500 hover:border-gold/40 hover:bg-white/[0.09]">
                <span className="mb-5 flex h-13 w-13 items-center justify-center rounded-2xl bg-gold/15 text-gold transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" style={{ height: 52, width: 52 }}>
                  <f.icon className="h-6 w-6" />
                </span>
                <h3 className="font-display text-2xl font-medium text-white">{f.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-white/60">{f.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══ reviews slider ═══ */
export function ReviewsSection() {
  const [reviews, setReviews] = useState<ReviewT[]>([]);
  useEffect(() => {
    api.get("/reviews").then((r) => setReviews(r.data.reviews)).catch(() => {});
  }, []);

  if (!reviews.length) return null;
  return (
    <section className="bg-white py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <SectionTitle
          kicker="Traveler stories"
          title="Loved by"
          italic="thousands"
          sub="Real reviews from real journeys — verified travelers who booked through TRAVELORA."
        />
        <Reveal>
          <Swiper
            className="reviews-swiper !pb-14"
            modules={[Autoplay, Pagination]}
            spaceBetween={26}
            slidesPerView={1}
            autoplay={{ delay: 4500, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            breakpoints={{ 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
          >
            {reviews.map((r) => (
              <SwiperSlide key={r.id} className="h-auto">
                <ReviewCard r={r} />
              </SwiperSlide>
            ))}
          </Swiper>
        </Reveal>
      </div>
    </section>
  );
}

/* ═══ final CTA band ═══ */
export function CTABand() {
  return (
    <section className="px-5 py-24 md:px-10 md:py-32">
      <Reveal className="mx-auto max-w-[1440px]">
        <div className="vignette relative overflow-hidden rounded-[36px] bg-ink px-6 py-20 text-center md:py-28">
          <img
            src="https://images.pexels.com/photos/15127207/pexels-photo-15127207.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600"
            alt="Pyramids at sunset"
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/30" />
          <div className="relative">
            <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.4em] text-gold">The world is waiting</p>
            <h2 className="mx-auto max-w-3xl font-display text-[clamp(2.2rem,5vw,4.2rem)] font-medium leading-[1.05] text-white">
              Your next story begins <em className="text-gradient-gold italic">with a single trip</em>
            </h2>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Button href="/tours" variant="gold" size="lg">Start Planning <ArrowRight className="h-4 w-4" /></Button>
              <Button href="/contact" variant="outlineLight" size="lg">Talk to an Expert</Button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
