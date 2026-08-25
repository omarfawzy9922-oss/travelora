"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { api, type Destination } from "@/services/api";
import PageHeader from "@/components/PageHeader";
import { DestinationCard } from "@/components/Cards";
import { CardSkeleton, EmptyState, Reveal } from "@/components/ui";

export default function DestinationsPage() {
  const [dests, setDests] = useState<Destination[] | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      api.get("/destinations", { params: { q: q || undefined } })
        .then((r) => setDests(r.data.destinations))
        .catch(() => setDests([]));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <>
      <PageHeader
        kicker="Explore the map"
        title="Destinations that"
        italic="stay with you"
        sub="Ten iconic corners of the planet — each with curated tours, hand-picked hotels and local experts waiting for you."
        image="https://images.pexels.com/photos/161815/santorini-oia-greece-water-161815.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600"
      />

      <section className="mx-auto max-w-[1440px] px-5 py-16 md:px-10 md:py-20">
        <Reveal className="mx-auto mb-14 max-w-xl">
          <div className="relative">
            <Search className="absolute left-5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search a city or country…"
              className="field-input rounded-full !py-4 !pl-12 shadow-card"
            />
          </div>
        </Reveal>

        {dests === null ? (
          <CardSkeleton count={8} />
        ) : dests.length === 0 ? (
          <EmptyState title="No destinations found" text="Try a different city or country name." />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {dests.map((d, i) => (
              <DestinationCard key={d.id} d={d} index={i} tall={i % 3 === 0} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
