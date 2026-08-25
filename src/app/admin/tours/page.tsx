"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Pencil, Trash2, Search, Star, Users, DollarSign, X } from "lucide-react";
import { api, CATEGORIES, fmtMoney, type Destination, type Tour, type ItineraryDay } from "@/services/api";
import { Modal, Button, Field, Spinner, EmptyState } from "@/components/ui";
import { useToast } from "@/components/Providers";

type FormState = {
  id?: number; title: string; destinationId: string; price: string; durationDays: string;
  category: string; image: string; availableSeats: string; featured: boolean;
  description: string; hotel: string; transportation: string; guide: string;
  includes: string; notIncluded: string; itinerary: ItineraryDay[];
};

const EMPTY: FormState = {
  title: "", destinationId: "", price: "", durationDays: "5", category: "adventure",
  image: "", availableSeats: "20", featured: false, description: "", hotel: "",
  transportation: "", guide: "", includes: "", notIncluded: "", itinerary: [],
};

export default function AdminToursPage() {
  const { push } = useToast();
  const [tours, setTours] = useState<Tour[] | null>(null);
  const [dests, setDests] = useState<Destination[]>([]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Tour | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const set = (k: keyof FormState, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  const load = useCallback(() => {
    api.get("/tours", { params: { q: q || undefined, limit: 100, sort: "newest" } })
      .then((r) => setTours(r.data.tours)).catch(() => setTours([]));
  }, [q]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    api.get("/destinations").then((r) => setDests(r.data.destinations)).catch(() => {});
  }, []);

  const openCreate = () => { setForm(EMPTY); setOpen(true); };
  const openEdit = (t: Tour) => {
    setForm({
      id: t.id, title: t.title, destinationId: String(t.destinationId), price: String(t.price),
      durationDays: String(t.durationDays), category: t.category, image: t.image,
      availableSeats: String(t.availableSeats), featured: t.featured, description: t.description,
      hotel: t.hotel ?? "", transportation: t.transportation ?? "", guide: t.guide ?? "",
      includes: (t.includes || []).join("\n"), notIncluded: (t.notIncluded || []).join("\n"),
      itinerary: t.itinerary || [],
    });
    setOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title, destinationId: Number(form.destinationId), price: Number(form.price),
      durationDays: Number(form.durationDays), category: form.category, image: form.image,
      availableSeats: Number(form.availableSeats), featured: form.featured, description: form.description,
      hotel: form.hotel, transportation: form.transportation, guide: form.guide,
      includes: form.includes.split("\n").map((s) => s.trim()).filter(Boolean),
      notIncluded: form.notIncluded.split("\n").map((s) => s.trim()).filter(Boolean),
      itinerary: form.itinerary.map((d, i) => ({ ...d, day: i + 1 })).filter((d) => d.title),
    };
    try {
      if (form.id) {
        await api.put(`/tours/${form.id}`, payload);
        push("success", "Tour updated successfully.");
      } else {
        await api.post("/tours", payload);
        push("success", "Tour created successfully.");
      }
      setOpen(false);
      load();
    } catch (err: unknown) {
      push("error", (err as { friendlyMessage?: string }).friendlyMessage || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    try {
      await api.delete(`/tours/${deleting.id}`);
      push("success", `“${deleting.title}” deleted.`);
      setDeleting(null);
      load();
    } catch {
      push("error", "Could not delete tour.");
    }
  };

  const setItin = (i: number, k: keyof ItineraryDay, v: string) => {
    setForm((f) => {
      const it = [...f.itinerary];
      it[i] = { ...it[i], [k]: v };
      return { ...f, itinerary: it };
    });
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-slate-400">Inventory</p>
          <h1 className="font-display text-4xl font-medium">Tours</h1>
        </div>
        <Button onClick={openCreate} variant="primary" size="sm"><Plus className="h-4 w-4" /> Add Tour</Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tours…" className="field-input rounded-full !pl-11" />
      </div>

      {tours === null ? <Spinner /> : tours.length === 0 ? (
        <EmptyState title="No tours found" text="Create your first tour package." action={<Button onClick={openCreate} variant="primary" size="sm"><Plus className="h-4 w-4" /> Add tour</Button>} />
      ) : (
        <div className="overflow-hidden rounded-[26px] bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-cream/60 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                  <th className="px-5 py-3.5">Tour</th><th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price</th><th className="px-5 py-3.5">Duration</th>
                  <th className="px-5 py-3.5">Seats</th><th className="px-5 py-3.5">Rating</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tours.map((t, i) => (
                  <motion.tr key={t.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-slate-50 transition hover:bg-cream/50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <img src={t.image} alt="" className="h-11 w-16 rounded-lg object-cover" />
                        <div className="min-w-0">
                          <p className="max-w-[240px] truncate font-extrabold">{t.title}</p>
                          <p className="text-xs text-slate-400">{t.destinationName}{t.featured && <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-[9px] font-extrabold uppercase text-[#a67c10]">Featured</span>}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3"><span className="rounded-full bg-primary/8 px-3 py-1 text-[11px] font-extrabold capitalize text-primary">{t.category}</span></td>
                    <td className="px-5 py-3 font-extrabold">{fmtMoney(t.price)}</td>
                    <td className="px-5 py-3 text-slate-500">{t.durationDays} days</td>
                    <td className="px-5 py-3"><span className="flex items-center gap-1.5 text-slate-500"><Users className="h-3.5 w-3.5" /> {t.availableSeats}</span></td>
                    <td className="px-5 py-3"><span className="flex items-center gap-1 font-bold"><Star className="h-3.5 w-3.5 fill-gold text-gold" /> {t.rating.toFixed(1)}</span></td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openEdit(t)} aria-label="Edit"
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/8 text-primary transition hover:bg-primary hover:text-white">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => setDeleting(t)} aria-label="Delete"
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-50 text-rose-500 transition hover:bg-rose-500 hover:text-white">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ═══ create / edit modal ═══ */}
      <Modal open={open} onClose={() => setOpen(false)} wide>
        <h2 className="mb-6 font-display text-3xl font-medium">{form.id ? "Edit tour" : "New tour"}</h2>
        <form onSubmit={save} className="grid gap-5 sm:grid-cols-2">
          <Field label="Tour title"><input required value={form.title} onChange={(e) => set("title", e.target.value)} className="field-input" /></Field>
          <Field label="Destination">
            <select required value={form.destinationId} onChange={(e) => set("destinationId", e.target.value)} className="field-input">
              <option value="">Select destination…</option>
              {dests.map((d) => <option key={d.id} value={d.id}>{d.name} — {d.country}</option>)}
            </select>
          </Field>
          <Field label="Price (USD / person)"><input required type="number" min={1} value={form.price} onChange={(e) => set("price", e.target.value)} className="field-input" /></Field>
          <Field label="Duration (days)"><input required type="number" min={1} max={30} value={form.durationDays} onChange={(e) => set("durationDays", e.target.value)} className="field-input" /></Field>
          <Field label="Category">
            <select value={form.category} onChange={(e) => set("category", e.target.value)} className="field-input">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Available seats"><input required type="number" min={0} value={form.availableSeats} onChange={(e) => set("availableSeats", e.target.value)} className="field-input" /></Field>
          <div className="sm:col-span-2">
            <Field label="Image URL"><input required value={form.image} onChange={(e) => set("image", e.target.value)} className="field-input" placeholder="https://…" /></Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Description"><textarea rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} className="field-input resize-none" /></Field>
          </div>
          <Field label="Hotel"><input value={form.hotel} onChange={(e) => set("hotel", e.target.value)} className="field-input" /></Field>
          <Field label="Transportation"><input value={form.transportation} onChange={(e) => set("transportation", e.target.value)} className="field-input" /></Field>
          <div className="sm:col-span-2">
            <Field label="Guide"><input value={form.guide} onChange={(e) => set("guide", e.target.value)} className="field-input" /></Field>
          </div>
          <Field label="Included (one per line)"><textarea rows={4} value={form.includes} onChange={(e) => set("includes", e.target.value)} className="field-input resize-none" /></Field>
          <Field label="Not included (one per line)"><textarea rows={4} value={form.notIncluded} onChange={(e) => set("notIncluded", e.target.value)} className="field-input resize-none" /></Field>

          {/* itinerary */}
          <div className="sm:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">Itinerary</span>
              <button type="button" onClick={() => set("itinerary" as never, [...form.itinerary, { day: form.itinerary.length + 1, title: "", description: "" }] as never)}
                className="rounded-full bg-ink px-4 py-1.5 text-[11px] font-extrabold text-white">+ Add day</button>
            </div>
            <div className="space-y-3">
              {form.itinerary.map((d, i) => (
                <div key={i} className="relative grid gap-2.5 rounded-2xl border border-slate-200 p-4 pt-5 sm:grid-cols-[64px_1fr]">
                  <span className="flex h-9 w-9 items-center justify-center self-start rounded-full bg-ink text-xs font-extrabold text-gold">{i + 1}</span>
                  <div className="space-y-2.5">
                    <input value={d.title} onChange={(e) => setItin(i, "title", e.target.value)} placeholder={`Day ${i + 1} title`} className="field-input !py-2.5" />
                    <input value={d.description} onChange={(e) => setItin(i, "description", e.target.value)} placeholder="What happens on this day…" className="field-input !py-2.5" />
                  </div>
                  <button type="button" onClick={() => set("itinerary" as never, form.itinerary.filter((_, x) => x !== i) as never)}
                    className="absolute right-3 top-3 rounded-full bg-rose-50 p-1.5 text-rose-500 hover:bg-rose-500 hover:text-white">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 p-4 sm:col-span-2">
            <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} className="h-5 w-5 accent-[#0b3d91]" />
            <div>
              <p className="text-sm font-extrabold">Featured tour</p>
              <p className="text-xs text-slate-400">Highlighted across the homepage and popular lists.</p>
            </div>
          </label>

          <div className="flex justify-end gap-3 sm:col-span-2">
            <Button onClick={() => setOpen(false)} variant="outline">Cancel</Button>
            <Button type="submit" disabled={saving} variant="primary">
              <DollarSign className="h-4 w-4" /> {saving ? "Saving…" : form.id ? "Save changes" : "Create tour"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* delete confirm */}
      <Modal open={!!deleting} onClose={() => setDeleting(null)}>
        <div className="text-center">
          <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-rose-500"><Trash2 className="h-7 w-7" /></span>
          <h3 className="font-display text-2xl font-medium">Delete this tour?</h3>
          <p className="mt-2 text-sm text-slate-500">“{deleting?.title}” and all its bookings & reviews will be permanently removed.</p>
          <div className="mt-7 flex justify-center gap-3">
            <Button onClick={() => setDeleting(null)} variant="outline">Keep it</Button>
            <button onClick={remove} className="rounded-full bg-rose-500 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-rose-600">
              Yes, delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
