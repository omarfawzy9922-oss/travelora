"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin, Clock, Users, Heart, Check, X, BedDouble, Bus, UserRound,
  CalendarCheck, ShieldCheck, Sparkles, ArrowRight,
} from "lucide-react";
import { api, fmtMoney, fmtDate, type Tour, type Review as ReviewT } from "@/services/api";
import { Stars, Reveal, Button, Spinner, EmptyState, Field } from "@/components/ui";
import TourCard from "@/components/TourCard";
import { ReviewCard } from "@/components/Cards";
import { useAuth, useToast } from "@/components/Providers";
import { useRouter } from "next/navigation";

const TABS = ["Overview", "Itinerary", "Included", "Reviews"] as const;

export default function TourDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user, favoriteIds, toggleFavorite } = useAuth();
  const { push } = useToast();

  const [tour, setTour] = useState<Tour | null>(null);
  const [reviews, setReviews] = useState<ReviewT[]>([]);
  const [related, setRelated] = useState<Tour[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get(`/tours/${id}`).then((r) => setTour(r.data.tour)).catch(() => setNotFound(true)),
      api.get("/reviews", { params: { tourId: id } }).then((r) => setReviews(r.data.reviews)).catch(() => {}),
    ]);
  }, [id]);

  useEffect(() => {
    if (tour?.destinationId) {
      api.get("/tours", { params: { destinationId: tour.destinationId } })
        .then((r) => setRelated(r.data.tours.filter((t: Tour) => t.id !== tour.id).slice(0, 3)))
        .catch(() => {});
    }
  }, [tour]);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { push("info", "Please sign in to write a review."); router.push("/login"); return; }
    setSending(true);
    try {
      await api.post("/reviews", { tourId: Number(id), rating, comment });
      push("success", "Thank you! Your review has been published.");
      setComment("");
      const r = await api.get("/reviews", { params: { tourId: id } });
      setReviews(r.data.reviews);
      const t = await api.get(`/tours/${id}`);
      setTour(t.data.tour);
    } catch (err: unknown) {
      push("error", (err as { friendlyMessage?: string }).friendlyMessage || "Could not save review.");
    } finally {
      setSending(false);
    }
  };

  const onFav = async () => {
    if (!user) { push("info", "Please sign in to save favorites."); router.push("/login"); return; }
    try {
      const added = await toggleFavorite(Number(id));
      push("success", added ? "Saved to favorites." : "Removed from favorites.");
    } catch { push("error", "Could not update favorites."); }
  };

  if (notFound)
    return (
      <div className="pt-40 pb-24">
        <EmptyState title="Tour not found" text="The journey you're looking for may have been moved or is no longer available."
          action={<Button href="/tours" variant="primary">Browse all tours</Button>} />
      </div>
    );
  if (!tour) return <div className="pt-32"><Spinner label="Preparing your journey…" /></div>;

  const gallery = [tour.image, ...(tour.gallery || []).filter((g) => g !== tour.image)];
  const fav = favoriteIds.has(tour.id);

  return (
    <>
      {/* ═══ gallery header ═══ */}
      <section className="bg-ink pb-10 pt-32 md:pt-36">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10">
          <div className="mb-8 flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="mb-3 flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.28em] text-gold">
                <MapPin className="h-4 w-4" /> {tour.destinationName}, {tour.country}
              </p>
              <h1 className="max-w-3xl font-display text-[clamp(2rem,5vw,3.6rem)] font-medium leading-[1.05] text-white">
                {tour.title}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/70">
                <span className="flex items-center gap-2"><Stars rating={tour.rating} /> <b className="text-white">{tour.rating.toFixed(1)}</b> ({tour.reviewsCount} reviews)</span>
                <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-gold" /> {tour.durationDays} days</span>
                <span className="flex items-center gap-2"><Users className="h-4 w-4 text-gold" /> {tour.availableSeats} seats left</span>
              </div>
            </div>
            <button onClick={onFav}
              className={`flex items-center gap-2.5 rounded-full border px-6 py-3 text-[13px] font-extrabold transition-all ${
                fav ? "border-rose-400 bg-rose-500/15 text-rose-300" : "border-white/25 text-white hover:border-gold hover:text-gold"
              }`}>
              <Heart className={`h-4 w-4 ${fav ? "fill-current" : ""}`} /> {fav ? "Saved" : "Save"}
            </button>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
            <motion.div layoutId="main-img" className="relative h-[320px] overflow-hidden rounded-[28px] md:h-[480px]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeImg}
                  initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: 0.55 }}
                  src={gallery[activeImg]} alt={tour.title}
                  className="h-full w-full object-cover"
                />
              </AnimatePresence>
              <span className="absolute left-5 top-5 rounded-full bg-gold px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-widest text-ink">
                {tour.category}
              </span>
            </motion.div>
            <div className="grid grid-cols-3 gap-4 lg:grid-cols-1 lg:grid-rows-3">
              {gallery.slice(1, 4).map((g, i) => (
                <button key={i} onClick={() => setActiveImg(i + 1)}
                  className={`relative overflow-hidden rounded-2xl border-2 transition-all ${activeImg === i + 1 ? "border-gold" : "border-transparent opacity-80 hover:opacity-100"}`}>
                  <img src={g} alt="" className="h-24 w-full object-cover md:h-full" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ body ═══ */}
      <section className="mx-auto max-w-[1440px] gap-12 px-5 py-14 md:px-10 lg:grid lg:grid-cols-[1fr_380px]">
        <div>
          {/* tabs */}
          <div className="mb-10 flex gap-1.5 overflow-x-auto rounded-full bg-white p-1.5 shadow-card">
            {TABS.map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`relative flex-1 whitespace-nowrap rounded-full px-5 py-3 text-[12px] font-extrabold uppercase tracking-wider transition ${
                  tab === t ? "text-white" : "text-slate-500 hover:text-ink"
                }`}>
                {tab === t && <motion.span layoutId="tour-tab" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
                <span className="relative z-10">{t}{t === "Reviews" && reviews.length ? ` (${reviews.length})` : ""}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }}>
              {tab === "Overview" && (
                <div className="space-y-8">
                  <Reveal>
                    <h2 className="font-display text-3xl font-medium">About this tour</h2>
                    <p className="mt-4 text-[15px] leading-[1.9] text-slate-600">{tour.description}</p>
                  </Reveal>
                  <div className="grid gap-4 sm:grid-cols-3">
                    {[
                      { icon: BedDouble, label: "Accommodation", value: tour.hotel },
                      { icon: Bus, label: "Transportation", value: tour.transportation },
                      { icon: UserRound, label: "Tour Guide", value: tour.guide },
                    ].map((s) => (
                      <Reveal key={s.label}>
                        <div className="h-full rounded-2xl bg-white p-5 shadow-card">
                          <s.icon className="mb-3 h-6 w-6 text-primary" />
                          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-400">{s.label}</p>
                          <p className="mt-1.5 text-[13px] font-semibold leading-snug text-ink">{s.value || "Included"}</p>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
              )}

              {tab === "Itinerary" && (
                <div className="relative space-y-0">
                  {(tour.itinerary || []).map((d, i) => (
                    <Reveal key={d.day} delay={i * 0.04}>
                      <div className="relative flex gap-6 pb-8 last:pb-0">
                        {i < (tour.itinerary?.length ?? 0) - 1 && (
                          <span className="absolute left-[21px] top-12 h-[calc(100%-2rem)] w-px bg-slate-200" />
                        )}
                        <span className="z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink font-display text-[15px] font-semibold text-gold">
                          {d.day}
                        </span>
                        <div className="rounded-2xl bg-white p-5 shadow-card flex-1">
                          <h3 className="text-[15px] font-extrabold text-ink">{d.title}</h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{d.description}</p>
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              )}

              {tab === "Included" && (
                <div className="grid gap-6 md:grid-cols-2">
                  <Reveal>
                    <div className="h-full rounded-3xl bg-white p-7 shadow-card">
                      <h3 className="mb-5 flex items-center gap-2.5 font-display text-2xl font-medium">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"><Check className="h-4.5 w-4.5" /></span>
                        What&apos;s included
                      </h3>
                      <ul className="space-y-3">
                        {(tour.includes || []).map((x) => (
                          <li key={x} className="flex items-start gap-3 text-sm text-slate-600">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {x}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Reveal>
                  <Reveal delay={0.1}>
                    <div className="h-full rounded-3xl bg-white p-7 shadow-card">
                      <h3 className="mb-5 flex items-center gap-2.5 font-display text-2xl font-medium">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-100 text-rose-500"><X className="h-4.5 w-4.5" /></span>
                        Not included
                      </h3>
                      <ul className="space-y-3">
                        {(tour.notIncluded || []).map((x) => (
                          <li key={x} className="flex items-start gap-3 text-sm text-slate-600">
                            <X className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" /> {x}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Reveal>
                </div>
              )}

              {tab === "Reviews" && (
                <div className="space-y-8">
                  {/* write review */}
                  <div className="rounded-3xl bg-white p-7 shadow-card">
                    <h3 className="font-display text-2xl font-medium">Share your experience</h3>
                    <form onSubmit={submitReview} className="mt-5 space-y-4">
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button type="button" key={s} onClick={() => setRating(s)}
                            className="text-2xl transition hover:scale-125" aria-label={`${s} stars`}>
                            <span className={s <= rating ? "text-gold" : "text-slate-200"}>★</span>
                          </button>
                        ))}
                        <span className="ml-2 text-sm font-bold text-slate-500">{rating}/5</span>
                      </div>
                      <Field label="Your review">
                        <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3}
                          placeholder="Tell fellow travelers what made this trip special…" className="field-input resize-none" />
                      </Field>
                      <Button type="submit" disabled={sending} variant="primary" size="sm">
                        {sending ? "Publishing…" : "Publish review"}
                      </Button>
                      <p className="text-xs text-slate-400">Reviews are enabled once you have a booking for this tour.</p>
                    </form>
                  </div>

                  {reviews.length === 0 ? (
                    <EmptyState title="No reviews yet" text="Be the first traveler to share your story." />
                  ) : (
                    <div className="grid gap-5 md:grid-cols-2">
                      {reviews.map((r) => <ReviewCard key={r.id} r={r} />)}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ═══ sticky booking card ═══ */}
        <aside>
          <div className="sticky top-24">
            <Reveal>
              <div className="overflow-hidden rounded-[28px] bg-ink text-white shadow-luxe">
                <div className="border-b border-white/10 p-7 pb-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-white/45">From</p>
                  <p className="mt-1 font-display text-5xl font-medium text-gold">
                    {fmtMoney(tour.price)}
                    <span className="ml-2 font-sans text-xs font-medium text-white/50">/ person</span>
                  </p>
                </div>
                <div className="space-y-4 p-7 text-sm">
                  {[
                    { icon: Clock, label: "Duration", value: `${tour.durationDays} days / ${tour.durationDays - 1} nights` },
                    { icon: Users, label: "Availability", value: `${tour.availableSeats} seats left` },
                    { icon: CalendarCheck, label: "Departures", value: "Every week, flexible dates" },
                    { icon: Sparkles, label: "Category", value: tour.category },
                  ].map((r) => (
                    <div key={r.label} className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2.5 text-white/55"><r.icon className="h-4 w-4 text-gold" /> {r.label}</span>
                      <span className="text-right font-bold capitalize">{r.value}</span>
                    </div>
                  ))}
                  <Link href={`/book/${tour.id}`}
                    className="btn-shine mt-2 flex items-center justify-center gap-2.5 rounded-full bg-gold py-4 text-[15px] font-extrabold text-ink transition hover:bg-[#ffce63] active:scale-[0.98]">
                    Book This Tour <ArrowRight className="h-4.5 w-4.5" />
                  </Link>
                  <p className="flex items-center justify-center gap-2 pt-1 text-center text-xs text-white/45">
                    <ShieldCheck className="h-4 w-4 text-gold" /> Free cancellation up to 14 days before
                  </p>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-5 rounded-3xl bg-white p-6 text-center shadow-card">
                <p className="text-sm font-bold text-ink">Need a custom journey?</p>
                <p className="mt-1 text-xs text-slate-400">Our travel designers build private itineraries.</p>
                <Link href="/contact" className="mt-3 inline-block text-[13px] font-extrabold text-primary underline-offset-4 hover:underline">
                  Talk to an expert →
                </Link>
              </div>
            </Reveal>
          </div>
        </aside>
      </section>

      {/* related */}
      {related.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-5 pb-24 md:px-10">
          <Reveal>
            <h2 className="mb-10 font-display text-[clamp(1.8rem,3.5vw,2.6rem)] font-medium">
              More in <em className="italic text-primary">{tour.destinationName}</em>
            </h2>
          </Reveal>
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((t, i) => <TourCard key={t.id} tour={t} index={i} />)}
          </div>
        </section>
      )}
    </>
  );
}
