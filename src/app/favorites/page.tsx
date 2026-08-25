"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, type Tour } from "@/services/api";
import PageHeader from "@/components/PageHeader";
import TourCard from "@/components/TourCard";
import { EmptyState, Button, CardSkeleton } from "@/components/ui";
import { useAuth, useToast } from "@/components/Providers";

export default function FavoritesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { push } = useToast();
  const [favs, setFavs] = useState<Tour[] | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      push("info", "Please sign in to view your favorites.");
      router.push("/login?next=/favorites");
      return;
    }
    if (user) {
      api.get("/favorites").then((r) => setFavs(r.data.favorites)).catch(() => setFavs([]));
    }
  }, [loading, user]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <PageHeader
        kicker="Your saved journeys"
        title="Favorites,"
        italic="your wishlist"
        sub="Every tour you loved, in one place — ready when you are."
        image="https://images.pexels.com/photos/15532995/pexels-photo-15532995.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600"
      />
      <section className="mx-auto max-w-[1440px] px-5 py-16 md:px-10 md:py-20">
        {favs === null ? (
          <CardSkeleton count={3} />
        ) : favs.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            text="Browse our tours and tap the heart to save the journeys you dream about."
            action={<Button href="/tours" variant="primary">Explore tours</Button>}
          />
        ) : (
          <>
            <p className="mb-8 text-sm font-semibold text-slate-400">{favs.length} saved tour{favs.length === 1 ? "" : "s"}</p>
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {favs.map((t, i) => <TourCard key={t.id} tour={t} index={i} />)}
            </div>
          </>
        )}
      </section>
    </>
  );
}
