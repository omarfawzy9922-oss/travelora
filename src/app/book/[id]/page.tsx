"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarDays, Users, Minus, Plus, CheckCircle2, ShieldCheck, ArrowLeft, Ticket } from "lucide-react";
import { api, fmtMoney, type Tour } from "@/services/api";
import { Field, Button, Spinner } from "@/components/ui";
import { useAuth, useToast } from "@/components/Providers";

export default function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user, loading } = useAuth();
  const { push } = useToast();

  const [tour, setTour] = useState<Tour | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ number: string; total: number } | null>(null);

  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const [form, setForm] = useState({ travelDate: tomorrow, people: 2, name: "", email: "", phone: "", country: "", specialRequests: "" });
  const set = (k: string, v: string | number) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    api.get(`/tours/${id}`).then((r) => setTour(r.data.tour)).catch(() => push("error", "Tour not found."));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!loading && !user) {
      push("info", "Please sign in to complete your booking.");
      router.push(`/login?next=/book/${id}`);
    }
    if (user) setForm((f) => ({ ...f, name: user.name, email: user.email, phone: user.phone ?? "", country: user.country ?? "" }));
  }, [loading, user, id]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tour) return;
    setSending(true);
    try {
      const { data } = await api.post("/bookings", { tourId: tour.id, ...form, people: Number(form.people) });
      setDone({ number: data.booking.bookingNumber, total: data.booking.totalPrice });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: unknown) {
      push("error", (err as { friendlyMessage?: string }).friendlyMessage || "Booking failed. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (!user || !tour) return <div className="pt-44"><Spinner label="Loading booking…" /></div>;

  const total = tour.price * Number(form.people || 1);

  return (
    <section className="min-h-screen bg-cream pb-24 pt-32 md:pt-40">
      <div className="mx-auto max-w-6xl px-5 md:px-10">
        <AnimatePresence mode="wait">
          {done ? (
            /* ═══ success ═══ */
            <motion.div key="success" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-xl overflow-hidden rounded-[32px] bg-white text-center shadow-luxe">
              <div className="bg-ink px-8 pb-10 pt-12">
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.25, type: "spring", stiffness: 260, damping: 16 }}
                  className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-400/15">
                  <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                </motion.span>
                <h1 className="mt-6 font-display text-3xl font-medium text-white md:text-4xl">Booking Submitted Successfully</h1>
                <p className="mt-3 text-sm text-white/60">A confirmation email is on its way to <b className="text-white">{form.email}</b></p>
              </div>
              <div className="px-8 py-10">
                <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-slate-400">Your booking number</p>
                <p className="mt-2 flex items-center justify-center gap-3 font-display text-4xl font-semibold text-ink">
                  <Ticket className="h-8 w-8 text-gold" /> {done.number}
                </p>
                <div className="mx-auto mt-6 max-w-sm rounded-2xl bg-cream p-5 text-left text-sm">
                  <div className="flex justify-between py-1"><span className="text-slate-500">Tour</span><b>{tour.title}</b></div>
                  <div className="flex justify-between py-1"><span className="text-slate-500">Travel date</span><b>{form.travelDate}</b></div>
                  <div className="flex justify-between py-1"><span className="text-slate-500">Travelers</span><b>{form.people}</b></div>
                  <div className="mt-2 flex justify-between border-t border-slate-200 pt-3"><span className="text-slate-500">Total</span><b className="text-primary">{fmtMoney(done.total)}</b></div>
                </div>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Button href="/dashboard" variant="primary">Go to My Dashboard</Button>
                  <Button href="/tours" variant="outline">Keep exploring</Button>
                </div>
              </div>
            </motion.div>
          ) : (
            /* ═══ form ═══ */
            <motion.div key="form" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
              <Link href={`/tour/${tour.id}`} className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-slate-400 transition hover:text-ink">
                <ArrowLeft className="h-4 w-4" /> Back to tour details
              </Link>
              <h1 className="font-display text-[clamp(2rem,4.5vw,3.4rem)] font-medium leading-tight">
                Complete your <em className="italic text-primary">booking</em>
              </h1>

              <form onSubmit={submit} className="mt-10 grid gap-8 lg:grid-cols-[1fr_400px]">
                {/* left: form fields */}
                <div className="space-y-6 rounded-[28px] bg-white p-7 shadow-card md:p-9">
                  <div className="grid gap-5 md:grid-cols-2">
                    <Field label="Travel date">
                      <div className="relative">
                        <CalendarDays className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input required type="date" min={tomorrow} value={form.travelDate} onChange={(e) => set("travelDate", e.target.value)} className="field-input" />
                      </div>
                    </Field>
                    <Field label={`Number of travelers (max ${tour.availableSeats})`}>
                      <div className="flex items-center justify-between rounded-[0.9rem] border-[1.5px] border-[#dce4ef] px-2 py-1.5">
                        <button type="button" onClick={() => set("people", Math.max(1, Number(form.people) - 1))}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-ink transition hover:bg-ink hover:text-white">
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="flex items-center gap-2 font-display text-xl font-semibold"><Users className="h-4 w-4 text-primary" /> {form.people}</span>
                        <button type="button" onClick={() => set("people", Math.min(tour.availableSeats, Number(form.people) + 1))}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-ink transition hover:bg-ink hover:text-white">
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </Field>
                    <Field label="Full name"><input required value={form.name} onChange={(e) => set("name", e.target.value)} className="field-input" placeholder="John Doe" /></Field>
                    <Field label="Email"><input required type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className="field-input" placeholder="you@email.com" /></Field>
                    <Field label="Phone"><input required value={form.phone} onChange={(e) => set("phone", e.target.value)} className="field-input" placeholder="+1 555 000 0000" /></Field>
                    <Field label="Country"><input required value={form.country} onChange={(e) => set("country", e.target.value)} className="field-input" placeholder="Your country" /></Field>
                  </div>
                  <Field label="Special requests (optional)">
                    <textarea rows={3} value={form.specialRequests} onChange={(e) => set("specialRequests", e.target.value)}
                      className="field-input resize-none" placeholder="Dietary needs, celebrations, room preferences…" />
                  </Field>
                  <Button type="submit" disabled={sending} variant="gold" size="lg" className="w-full">
                    {sending ? "Submitting your booking…" : `Confirm Booking — ${fmtMoney(total)}`}
                  </Button>
                  <p className="flex items-center justify-center gap-2 text-xs text-slate-400">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" /> No payment required now — pay after confirmation.
                  </p>
                </div>

                {/* right: summary */}
                <aside>
                  <div className="sticky top-24 overflow-hidden rounded-[28px] bg-white shadow-card">
                    <div className="relative h-44">
                      <img src={tour.image} alt={tour.title} className="h-full w-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
                      <div className="absolute bottom-4 left-5 right-5">
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">{tour.destinationName}</p>
                        <h3 className="font-display text-xl font-semibold text-white">{tour.title}</h3>
                      </div>
                    </div>
                    <div className="space-y-3 p-6 text-sm">
                      <div className="flex justify-between"><span className="text-slate-500">Duration</span><b>{tour.durationDays} days</b></div>
                      <div className="flex justify-between"><span className="text-slate-500">Price / person</span><b>{fmtMoney(tour.price)}</b></div>
                      <div className="flex justify-between"><span className="text-slate-500">Travelers</span><b>× {form.people}</b></div>
                      <div className="flex justify-between"><span className="text-slate-500">Taxes &amp; fees</span><b className="text-emerald-600">Included</b></div>
                      <div className="flex justify-between border-t border-dashed border-slate-200 pt-4 text-base">
                        <span className="font-bold">Total</span>
                        <motion.b key={total} initial={{ scale: 1.15, color: "#0b3d91" }} animate={{ scale: 1, color: "#071a2b" }} className="font-display text-2xl">
                          {fmtMoney(total)}
                        </motion.b>
                      </div>
                    </div>
                  </div>
                </aside>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
