"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, SlidersHorizontal, X, RefreshCw } from "lucide-react";
import { api, CATEGORIES, fmtMoney, type Destination, type Tour } from "@/services/api";
import TourCard from "@/components/TourCard";
import PageHeader from "@/components/PageHeader";
import { CardSkeleton, EmptyState, Button, Reveal } from "@/components/ui";

function ToursInner() {
  const params = useSearchParams();
  const [tours, setTours] = useState<Tour[] | null>(null);
  const [error, setError] = useState(false);
  const [dests, setDests] = useState<Destination[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [q, setQ] = useState(params.get("q") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "all");
  const [destinationId, setDestinationId] = useState(params.get("destinationId") ?? "");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [maxDays, setMaxDays] = useState(14);
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState("popular");

  useEffect(() => {
    api.get("/destinations").then((r) => setDests(r.data.destinations)).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setError(false);
    try {
      const { data } = await api.get("/tours", {
        params: {
          q: q || undefined,
          category: category === "all" ? undefined : category,
          destinationId: destinationId || undefined,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
          maxDays: maxDays < 14 ? maxDays : undefined,
          minRating: minRating || undefined,
          sort,
        },
      });
      setTours(data.tours);
    } catch {
      setError(true);
      setTours([]);
    }
  }, [q, category, destinationId, minPrice, maxPrice, maxDays, minRating, sort]);

  useEffect(() => {
    setTours(null);
    const t = setTimeout(load, 280); // debounce
    return () => clearTimeout(t);
  }, [load]);

  const reset = () => {
    setQ(""); setCategory("all"); setDestinationId(""); setMinPrice(""); setMaxPrice("");
    setMaxDays(14); setMinRating(0); setSort("popular");
  };

  const FilterPanel = useMemo(() => (
    <div className="space-y-8">
      <div>
        <h4 className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.2em] text-slate-400">Category</h4>
        <div className="flex flex-wrap gap-2">
          {["all", ...CATEGORIES].map((c) => (
            <button key={c} onClick={() => setCategory(c)}
              className={`rounded-full px-4 py-2 text-[11px] font-extrabold uppercase tracking-wider transition-all ${
                category === c ? "bg-ink text-white shadow-card" : "bg-white text-slate-500 hover:bg-slate-100"
              }`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h4 className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.2em] text-slate-400">Destination</h4>
        <select value={destinationId} onChange={(e) => setDestinationId(e.target.value)} className="field-input">
          <option value="">All destinations</option>
          {dests.map((d) => <option key={d.id} value={d.id}>{d.name} — {d.country}</option>)}
        </select>
      </div>

      <div>
        <h4 className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.2em] text-slate-400">Price range (USD)</h4>
        <div className="flex items-center gap-3">
          <input type="number" min={0} placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="field-input" />
          <span className="text-slate-300">—</span>
          <input type="number" min={0} placeholder="Max" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="field-input" />
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h4 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-slate-400">Max duration</h4>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-extrabold text-primary">
            {maxDays >= 14 ? "Any" : `${maxDays} days`}
          </span>
        </div>
        <input type="range" min={3} max={14} value={maxDays} onChange={(e) => setMaxDays(Number(e.target.value))}
          className="w-full accent-primary" />
      </div>

      <div>
        <h4 className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.2em] text-slate-400">Minimum rating</h4>
        <div className="flex gap-2">
          {[0, 4, 4.5, 4.8].map((r) => (
            <button key={r} onClick={() => setMinRating(r)}
              className={`rounded-full px-4 py-2 text-[11px] font-extrabold transition-all ${
                minRating === r ? "bg-gold text-ink shadow-card" : "bg-white text-slate-500 hover:bg-slate-100"
              }`}>
              {r === 0 ? "Any" : `${r}★+`}
            </button>
          ))}
        </div>
      </div>

      <button onClick={reset} className="flex items-center gap-2 text-[12px] font-bold text-slate-400 transition hover:text-ink">
        <RefreshCw className="h-3.5 w-3.5" /> Reset all filters
      </button>
    </div>
  ), [category, destinationId, minPrice, maxPrice, maxDays, minRating, dests]);

  return (
    <>
      <PageHeader
        kicker="Tour packages"
        title="Find your perfect"
        italic="journey"
        sub="Search and filter our hand-crafted tours — honeymoons, family escapes, luxury retreats and wild adventures."
        image="https://images.pexels.com/photos/35309605/pexels-photo-35309605.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600"
      />

      <section className="mx-auto max-w-[1440px] px-5 py-16 md:px-10 md:py-20">
        {/* toolbar */}
        <Reveal className="mb-10 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search destinations, tours, countries…"
              className="field-input rounded-full !pl-11 !py-3.5" />
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="field-input w-auto rounded-full !py-3.5 font-semibold">
            <option value="popular">Most popular</option>
            <option value="price-asc">Price: low → high</option>
            <option value="price-desc">Price: high → low</option>
            <option value="duration">Shortest first</option>
            <option value="newest">Newest</option>
          </select>
          <button onClick={() => setFiltersOpen(true)}
            className="flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-[13px] font-extrabold text-white lg:hidden">
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>
        </Reveal>

        <div className="grid gap-10 lg:grid-cols-[290px_1fr]">
          {/* sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-[26px] bg-cream p-7 shadow-card">{FilterPanel}</div>
          </aside>

          {/* results */}
          <div>
            {tours === null ? (
              <CardSkeleton count={6} />
            ) : error ? (
              <EmptyState
                title="Something went wrong"
                text="We couldn't load the tours. Please check your connection and try again."
                action={<Button onClick={load} variant="primary">Try again</Button>}
              />
            ) : tours.length === 0 ? (
              <EmptyState
                title="No tours match your filters"
                text="Try widening your price range or choosing a different destination."
                action={<Button onClick={reset} variant="outline">Reset filters</Button>}
              />
            ) : (
              <>
                <p className="mb-6 text-sm font-semibold text-slate-400">
                  {tours.length} journey{tours.length === 1 ? "" : "s"} found
                </p>
                <motion.div layout className="grid gap-7 sm:grid-cols-2 xl:grid-cols-3">
                  <AnimatePresence mode="popLayout">
                    {tours.map((t, i) => (
                      <motion.div key={t.id} layout
                        initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.35 }}
                      >
                        <TourCard tour={t} index={i} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* mobile filters drawer */}
      <AnimatePresence>
        {filtersOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setFiltersOpen(false)} className="fixed inset-0 z-[140] bg-ink/60 backdrop-blur-sm lg:hidden" />
            <motion.div
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed bottom-0 right-0 top-0 z-[150] w-[86vw] max-w-sm overflow-y-auto bg-cream p-7 lg:hidden"
            >
              <div className="mb-8 flex items-center justify-between">
                <h3 className="font-display text-2xl font-semibold">Filters</h3>
                <button onClick={() => setFiltersOpen(false)} className="rounded-full bg-white p-2.5 shadow-card">
                  <X className="h-4 w-4" />
                </button>
              </div>
              {FilterPanel}
              <Button onClick={() => setFiltersOpen(false)} variant="primary" className="mt-10 w-full">
                Show results
              </Button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export default function ToursPage() {
  return (
    <Suspense fallback={null}>
      <ToursInner />
    </Suspense>
  );
}
