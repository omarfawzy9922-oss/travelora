"use client";

import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { api, fmtMoney, fmtDate, BOOKING_STATUSES, type Booking } from "@/services/api";
import { StatusPill, Spinner, EmptyState } from "@/components/ui";
import { useToast } from "@/components/Providers";

export default function AdminBookingsPage() {
  const { push } = useToast();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");

  const load = useCallback(() => {
    api.get("/bookings", { params: { scope: "all", q: q || undefined, status } })
      .then((r) => setBookings(r.data.bookings)).catch(() => setBookings([]));
  }, [q, status]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const setBookingStatus = async (b: Booking, s: string) => {
    try {
      await api.patch(`/bookings/${b.id}`, { status: s });
      push("success", `${b.bookingNumber} → ${s}`);
      load();
    } catch {
      push("error", "Could not update status.");
    }
  };

  return (
    <div className="space-y-7">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-slate-400">Operations</p>
        <h1 className="font-display text-4xl font-medium">Bookings</h1>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search booking #, customer, tour…" className="field-input rounded-full !pl-11" />
        </div>
        <div className="flex flex-wrap gap-2">
          {["all", ...BOOKING_STATUSES].map((s) => (
            <button key={s} onClick={() => setStatus(s)}
              className={`rounded-full px-4 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition ${
                status === s ? "bg-ink text-white" : "bg-white text-slate-500 hover:bg-slate-100"
              }`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {bookings === null ? <Spinner /> : bookings.length === 0 ? (
        <EmptyState title="No bookings found" text="Try another search or status filter." />
      ) : (
        <div className="overflow-hidden rounded-[26px] bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-cream/60 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                  <th className="px-5 py-3.5">Booking #</th><th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Tour</th><th className="px-5 py-3.5">Travel date</th>
                  <th className="px-5 py-3.5">People</th><th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5">Change status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id} className="border-b border-slate-50 transition hover:bg-cream/50">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-primary">{b.bookingNumber}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-extrabold">{b.name}</p>
                      <p className="text-xs text-slate-400">{b.email}</p>
                    </td>
                    <td className="max-w-[220px] truncate px-5 py-3.5 text-slate-500">{b.tour?.title}</td>
                    <td className="px-5 py-3.5 text-slate-500">{fmtDate(b.travelDate)}</td>
                    <td className="px-5 py-3.5 text-center font-bold">{b.people}</td>
                    <td className="px-5 py-3.5 font-extrabold">{fmtMoney(b.totalPrice)}</td>
                    <td className="px-5 py-3.5"><StatusPill status={b.status} /></td>
                    <td className="px-5 py-3.5">
                      <select value={b.status} onChange={(e) => setBookingStatus(b, e.target.value)}
                        className="rounded-full border-[1.5px] border-slate-200 bg-white px-3.5 py-2 text-xs font-bold capitalize outline-none transition focus:border-[#0b3d91]">
                        {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
