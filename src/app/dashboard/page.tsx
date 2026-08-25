"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutGrid, CalendarHeart, Heart, Settings, LogOut, Plane,
  ArrowRight, MapPin, Users, XCircle, Sparkles,
} from "lucide-react";
import { api, fmtMoney, fmtDate, type Booking, type Tour } from "@/services/api";
import { StatusPill, EmptyState, Button, Field, Spinner, Reveal } from "@/components/ui";
import TourCard from "@/components/TourCard";
import { useAuth, useToast } from "@/components/Providers";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "bookings", label: "My Bookings", icon: CalendarHeart },
  { id: "favorites", label: "Favorites", icon: Heart },
  { id: "settings", label: "Edit Profile", icon: Settings },
] as const;

export default function DashboardPage() {
  const { user, loading, logout, updateUser } = useAuth();
  const router = useRouter();
  const { push } = useToast();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("overview");
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [favs, setFavs] = useState<Tour[] | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      push("info", "Please sign in first.");
      router.push("/login?next=/dashboard");
    }
  }, [loading, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadBookings = useCallback(() => {
    api.get("/bookings").then((r) => setBookings(r.data.bookings)).catch(() => setBookings([]));
  }, []);
  const loadFavs = useCallback(() => {
    api.get("/favorites").then((r) => setFavs(r.data.favorites)).catch(() => setFavs([]));
  }, []);

  useEffect(() => {
    if (user) { loadBookings(); loadFavs(); }
  }, [user, tab]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading || !user) return <div className="pt-44"><Spinner label="Loading your dashboard…" /></div>;

  const upcoming = (bookings ?? []).filter((b) => new Date(b.travelDate) > new Date() && ["pending", "confirmed"].includes(b.status));
  const previous = (bookings ?? []).filter((b) => new Date(b.travelDate) <= new Date() || b.status === "completed");

  const cancelBooking = async (b: Booking) => {
    try {
      await api.patch(`/bookings/${b.id}`, { status: "cancelled" });
      push("success", `Booking ${b.bookingNumber} cancelled.`);
      loadBookings();
    } catch (err: unknown) {
      push("error", (err as { friendlyMessage?: string }).friendlyMessage || "Could not cancel.");
    }
  };

  return (
    <section className="min-h-screen bg-cream pb-24 pt-28 md:pt-36">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* greeting */}
        <Reveal className="mb-10 flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-ink font-display text-2xl font-semibold text-gold shadow-card">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-slate-400">Traveler dashboard</p>
              <h1 className="font-display text-3xl font-medium md:text-4xl">Hello, {user.name.split(" ")[0]} <em className="italic text-primary">✦</em></h1>
            </div>
          </div>
          <Button href="/tours" variant="gold" size="sm"><Plane className="h-4 w-4" /> Plan a new trip</Button>
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          {/* sidebar */}
          <aside>
            <div className="sticky top-24 space-y-1.5 rounded-[26px] bg-white p-3 shadow-card">
              {TABS.map((t) => (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={`relative flex w-full items-center gap-3 rounded-2xl px-4.5 py-3.5 text-sm font-bold transition ${
                    tab === t.id ? "text-white" : "text-slate-500 hover:bg-cream hover:text-ink"
                  }`}>
                  {tab === t.id && (
                    <motion.span layoutId="dash-tab" className="absolute inset-0 rounded-2xl bg-ink" transition={{ type: "spring", stiffness: 350, damping: 32 }} />
                  )}
                  <t.icon className="relative z-10 h-4.5 w-4.5" />
                  <span className="relative z-10">{t.label}</span>
                  {t.id === "favorites" && favs && favs.length > 0 && (
                    <span className="relative z-10 ml-auto rounded-full bg-gold px-2 py-0.5 text-[10px] font-extrabold text-ink">{favs.length}</span>
                  )}
                </button>
              ))}
              <button
                onClick={async () => { await logout(); push("info", "Signed out. See you soon!"); router.push("/"); }}
                className="flex w-full items-center gap-3 rounded-2xl px-4.5 py-3.5 text-sm font-bold text-rose-500 transition hover:bg-rose-50">
                <LogOut className="h-4.5 w-4.5" /> Sign out
              </button>
            </div>
          </aside>

          {/* content */}
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
              {tab === "overview" && (
                <div className="space-y-7">
                  <div className="grid gap-5 sm:grid-cols-3">
                    {[
                      { label: "Total bookings", value: bookings?.length ?? 0, icon: CalendarHeart, tint: "bg-primary/10 text-primary" },
                      { label: "Upcoming trips", value: upcoming.length, icon: Plane, tint: "bg-gold/15 text-[#a67c10]" },
                      { label: "Places visited", value: previous.filter((p) => p.status === "completed").length, icon: MapPin, tint: "bg-emerald-100 text-emerald-600" },
                    ].map((s) => (
                      <motion.div key={s.label} whileHover={{ y: -4 }} className="rounded-3xl bg-white p-6 shadow-card">
                        <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${s.tint}`}><s.icon className="h-5 w-5" /></span>
                        <p className="mt-4 font-display text-4xl font-semibold">{s.value}</p>
                        <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-400">{s.label}</p>
                      </motion.div>
                    ))}
                  </div>

                  <div className="rounded-[26px] bg-ink p-7 text-white md:p-9">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.3em] text-gold"><Sparkles className="h-4 w-4" /> Member perk</p>
                        <h3 className="mt-2 font-display text-2xl font-medium md:text-3xl">You&apos;re 1 trip away from <em className="text-gradient-gold italic">Gold status</em></h3>
                        <p className="mt-2 text-sm text-white/55">Gold members get 10% off every booking + free room upgrades.</p>
                      </div>
                      <Button href="/tours" variant="gold">Book now <ArrowRight className="h-4 w-4" /></Button>
                    </div>
                  </div>

                  <h3 className="pt-2 font-display text-2xl font-medium">Next adventures</h3>
                  {bookings === null ? <Spinner /> : upcoming.length === 0 ? (
                    <EmptyState title="No upcoming trips yet" text="Your next story is one click away."
                      action={<Button href="/tours" variant="primary" size="sm">Explore tours</Button>} />
                  ) : (
                    <div className="space-y-4">
                      {upcoming.slice(0, 3).map((b) => <BookingRow key={b.id} b={b} onCancel={cancelBooking} />)}
                    </div>
                  )}
                </div>
              )}

              {tab === "bookings" && (
                <div className="space-y-8">
                  <div>
                    <h3 className="mb-4 font-display text-2xl font-medium">Upcoming</h3>
                    {bookings === null ? <Spinner /> : upcoming.length === 0 ? (
                      <EmptyState title="Nothing scheduled" text="Browse tours and lock in your next escape." />
                    ) : (
                      <div className="space-y-4">{upcoming.map((b) => <BookingRow key={b.id} b={b} onCancel={cancelBooking} />)}</div>
                    )}
                  </div>
                  <div>
                    <h3 className="mb-4 font-display text-2xl font-medium">Previous trips</h3>
                    {bookings === null ? <Spinner /> : previous.length === 0 ? (
                      <EmptyState title="No previous trips" text="Completed journeys will appear here." />
                    ) : (
                      <div className="space-y-4">{previous.map((b) => <BookingRow key={b.id} b={b} onCancel={cancelBooking} />)}</div>
                    )}
                  </div>
                </div>
              )}

              {tab === "favorites" && (
                favs === null ? <Spinner /> : favs.length === 0 ? (
                  <EmptyState title="No favorites yet" text="Tap the heart on any tour to save it here."
                    action={<Button href="/tours" variant="primary" size="sm">Find inspiration</Button>} />
                ) : (
                  <div className="grid gap-7 sm:grid-cols-2">
                    {favs.map((t, i) => <TourCard key={t.id} tour={t} index={i} />)}
                  </div>
                )
              )}

              {tab === "settings" && <SettingsTab user={user} updateUser={updateUser} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function BookingRow({ b, onCancel }: { b: Booking; onCancel: (b: Booking) => void }) {
  return (
    <motion.div layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-5 rounded-3xl bg-white p-5 shadow-card sm:flex-row sm:items-center">
      <Link href={b.tour ? `/tour/${b.tour.id}` : "#"} className="relative h-24 w-full shrink-0 overflow-hidden rounded-2xl sm:w-36">
        {b.tour && <img src={b.tour.image} alt="" className="h-full w-full object-cover transition-transform duration-700 hover:scale-110" />}
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-full bg-cream px-3 py-1 text-[10px] font-extrabold tracking-widest text-slate-500">{b.bookingNumber}</span>
          <StatusPill status={b.status} />
        </div>
        <h4 className="mt-1.5 truncate font-display text-xl font-semibold">{b.tour?.title ?? "Tour"}</h4>
        <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-400">
          <span>Departs {fmtDate(b.travelDate)}</span>
          <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {b.people} travelers</span>
          <span className="text-primary">{fmtMoney(b.totalPrice)}</span>
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        {b.tour && ["completed"].includes(b.status) && (
          <Link href={`/tour/${b.tour.id}`} className="rounded-full bg-gold/15 px-5 py-2.5 text-[12px] font-extrabold text-[#a67c10] transition hover:bg-gold hover:text-ink">
            Review
          </Link>
        )}
        {["pending", "confirmed"].includes(b.status) && (
          <button onClick={() => onCancel(b)}
            className="flex items-center gap-1.5 rounded-full bg-rose-50 px-5 py-2.5 text-[12px] font-extrabold text-rose-500 transition hover:bg-rose-500 hover:text-white">
            <XCircle className="h-3.5 w-3.5" /> Cancel
          </button>
        )}
      </div>
    </motion.div>
  );
}

function SettingsTab({ user, updateUser }: { user: { name: string; email: string; phone: string | null; country: string | null }; updateUser: (u: import("@/services/api").User) => void }) {
  const { push } = useToast();
  const [form, setForm] = useState({ name: user.name, phone: user.phone ?? "", country: user.country ?? "", newPassword: "" });
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.put("/auth/me", form);
      updateUser(data.user);
      push("success", "Profile updated successfully.");
      setForm((f) => ({ ...f, newPassword: "" }));
    } catch (err: unknown) {
      push("error", (err as { friendlyMessage?: string }).friendlyMessage || "Update failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="max-w-xl space-y-5 rounded-[26px] bg-white p-7 shadow-card md:p-9">
      <h3 className="font-display text-2xl font-medium">Profile settings</h3>
      <Field label="Full name">
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field-input" />
      </Field>
      <Field label="Email (cannot be changed)">
        <input value={user.email} disabled className="field-input opacity-50" />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Phone">
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="field-input" />
        </Field>
        <Field label="Country">
          <input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="field-input" />
        </Field>
      </div>
      <Field label="New password (leave empty to keep current)">
        <input type="password" minLength={6} autoComplete="new-password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} className="field-input" placeholder="••••••••" />
      </Field>
      <Button type="submit" disabled={busy} variant="primary">{busy ? "Saving…" : "Save changes"}</Button>
    </form>
  );
}
