"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Users, Map, CalendarHeart, Clock, CheckCircle2, DollarSign, ArrowUpRight,
} from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, AreaChart, Area,
} from "recharts";
import { api, fmtMoney } from "@/services/api";
import { StatusPill, Counter, Spinner } from "@/components/ui";

type Stats = {
  totals: Record<string, number>;
  monthly: { month: string; bookings: number; revenue: number }[];
  byStatus: { status: string; count: number }[];
  recent: { id: number; number: string; status: string; people: number; total: number; created_at: string; user_name: string; tour_title: string }[];
  topTours: { title: string; price: number; bookings: number; revenue: number }[];
};

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b", confirmed: "#10b981", completed: "#00a8e8", cancelled: "#f43f5e",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.get("/admin/stats").then((r) => setStats(r.data)).catch(() => setStats(null));
  }, []);

  if (!stats) return <Spinner label="Loading analytics…" />;

  const t = stats.totals;
  const cards = [
    { label: "Total Revenue", value: t.total_revenue, money: true, icon: DollarSign, tint: "bg-emerald-100 text-emerald-600" },
    { label: "Total Bookings", value: t.total_bookings, icon: CalendarHeart, tint: "bg-primary/10 text-primary" },
    { label: "Pending", value: t.pending_bookings, icon: Clock, tint: "bg-amber-100 text-amber-600" },
    { label: "Confirmed", value: t.confirmed_bookings, icon: CheckCircle2, tint: "bg-sky/15 text-sky" },
    { label: "Total Users", value: t.total_users, icon: Users, tint: "bg-violet-100 text-violet-600" },
    { label: "Total Tours", value: t.total_tours, icon: Map, tint: "bg-rose-100 text-rose-500" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-slate-400">Admin console</p>
          <h1 className="font-display text-4xl font-medium">Dashboard</h1>
        </div>
        <Link href="/admin/tours" className="btn-shine flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-[13px] font-extrabold text-white transition hover:bg-primary">
          Manage tours <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {/* stat cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c, i) => (
          <motion.div key={c.label}
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.6 }}
            whileHover={{ y: -5 }}
            className="rounded-[26px] bg-white p-6 shadow-card">
            <div className="flex items-start justify-between">
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${c.tint}`}><c.icon className="h-5.5 w-5.5" /></span>
            </div>
            <p className="mt-5 font-display text-[34px] font-semibold leading-none">
              {c.money ? fmtMoney(Number(c.value)) : <Counter to={Number(c.value)} />}
            </p>
            <p className="mt-2 text-xs font-bold uppercase tracking-wider text-slate-400">{c.label}</p>
          </motion.div>
        ))}
      </div>

      {/* charts */}
      <div className="grid gap-6 xl:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="rounded-[26px] bg-white p-6 shadow-card xl:col-span-2">
          <h3 className="mb-1 font-display text-xl font-semibold">Revenue by month</h3>
          <p className="mb-5 text-xs font-semibold text-slate-400">Confirmed + completed bookings</p>
          <div className="h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthly} margin={{ left: 0, right: 8, top: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip cursor={{ fill: "rgba(11,61,145,0.05)" }} formatter={(v) => [fmtMoney(Number(v)), "Revenue"]}
                  contentStyle={{ borderRadius: 16, border: "none", boxShadow: "0 14px 40px -14px rgba(7,26,43,.3)" }} />
                <Bar dataKey="revenue" radius={[10, 10, 2, 2]} fill="#0b3d91" maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}
          className="rounded-[26px] bg-white p-6 shadow-card">
          <h3 className="mb-1 font-display text-xl font-semibold">Bookings by status</h3>
          <p className="mb-3 text-xs font-semibold text-slate-400">All time distribution</p>
          <div className="h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stats.byStatus} dataKey="count" nameKey="status" innerRadius={58} outerRadius={88} paddingAngle={4} strokeWidth={0}>
                  {stats.byStatus.map((s) => <Cell key={s.status} fill={STATUS_COLORS[s.status] ?? "#94a3b8"} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 16, border: "none", boxShadow: "0 14px 40px -14px rgba(7,26,43,.3)" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {stats.byStatus.map((s) => (
              <span key={s.status} className="flex items-center gap-1.5 text-[11px] font-bold capitalize text-slate-500">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_COLORS[s.status] }} />
                {s.status} ({s.count})
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* monthly bookings area */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.34 }}
          className="rounded-[26px] bg-ink p-6 text-white shadow-card">
          <h3 className="mb-1 font-display text-xl font-semibold">Booking volume</h3>
          <p className="mb-5 text-xs font-semibold text-white/40">New bookings per month</p>
          <div className="h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.monthly} margin={{ left: -18, right: 8, top: 4 }}>
                <defs>
                  <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f4b942" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#f4b942" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "rgba(255,255,255,.45)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "rgba(255,255,255,.45)" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 16, border: "none" }} />
                <Area type="monotone" dataKey="bookings" stroke="#f4b942" strokeWidth={2.5} fill="url(#goldFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* top tours */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="rounded-[26px] bg-white p-6 shadow-card xl:col-span-2">
          <h3 className="mb-5 font-display text-xl font-semibold">Top performing tours</h3>
          <div className="space-y-3.5">
            {stats.topTours.map((tr, i) => (
              <div key={tr.title} className="flex items-center gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream font-display text-sm font-semibold text-primary">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold">{tr.title}</p>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (tr.bookings / Math.max(1, stats.topTours[0]?.bookings ?? 1)) * 100)}%` }}
                      transition={{ duration: 1, delay: 0.5 + i * 0.08 }} className="h-full rounded-full bg-gradient-to-r from-primary to-sky" />
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-extrabold">{tr.bookings} bookings</p>
                  <p className="text-xs font-semibold text-emerald-600">{fmtMoney(Number(tr.revenue))}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* recent bookings */}
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.46 }}
        className="overflow-hidden rounded-[26px] bg-white shadow-card">
        <div className="flex items-center justify-between p-6 pb-4">
          <h3 className="font-display text-xl font-semibold">Recent bookings</h3>
          <Link href="/admin/bookings" className="text-[12px] font-extrabold text-primary hover:underline">View all →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-y border-slate-100 bg-cream/60 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                <th className="px-6 py-3">Booking</th><th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Tour</th><th className="px-6 py-3">Total</th><th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent.map((b) => (
                <tr key={b.id} className="border-b border-slate-50 transition hover:bg-cream/50">
                  <td className="px-6 py-3.5 font-mono text-xs font-bold text-primary">{b.number}</td>
                  <td className="px-6 py-3.5 font-bold">{b.user_name}</td>
                  <td className="max-w-[260px] truncate px-6 py-3.5 text-slate-500">{b.tour_title}</td>
                  <td className="px-6 py-3.5 font-extrabold">{fmtMoney(Number(b.total))}</td>
                  <td className="px-6 py-3.5"><StatusPill status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
