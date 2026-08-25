"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Mail, Lock, Plane, ArrowRight } from "lucide-react";
import { Field, Button } from "@/components/ui";
import { useAuth, useToast } from "@/components/Providers";

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { login } = useAuth();
  const { push } = useToast();
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(form.email, form.password);
      push("success", `Welcome back, ${u.name.split(" ")[0]}!`);
      const next = params.get("next");
      router.push(next || (u.role === "admin" ? "/admin" : "/dashboard"));
    } catch (err: unknown) {
      push("error", (err as { friendlyMessage?: string }).friendlyMessage || "Sign in failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="grid min-h-screen lg:grid-cols-2">
      {/* form side */}
      <div className="flex items-center justify-center bg-cream px-6 pb-16 pt-32 lg:pt-16">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md">
          <Link href="/" className="mb-10 flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-gold"><Plane className="h-5 w-5" /></span>
            <span className="font-display text-xl font-semibold tracking-[0.14em]">TRAVEL<span className="text-primary">ORA</span></span>
          </Link>

          <h1 className="font-display text-[clamp(2rem,4vw,3rem)] font-medium leading-tight">Welcome <em className="italic text-primary">back</em></h1>
          <p className="mt-3 text-sm text-slate-500">Sign in to manage your bookings, favorites and journeys.</p>

          <form onSubmit={submit} className="mt-9 space-y-5">
            <Field label="Email address">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input required type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="field-input !pl-11" placeholder="you@email.com" />
              </div>
            </Field>
            <Field label="Password">
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input required type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="field-input !pl-11" placeholder="••••••••" />
              </div>
            </Field>
            <Button type="submit" disabled={busy} variant="primary" size="lg" className="w-full">
              {busy ? "Signing in…" : <>Sign In <ArrowRight className="h-4 w-4" /></>}
            </Button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-500">
            New to TRAVELORA?{" "}
            <Link href="/register" className="font-extrabold text-primary hover:underline">Create an account</Link>
          </p>

          <div className="mt-9 rounded-2xl border border-dashed border-slate-300 bg-white/70 p-5 text-xs leading-relaxed text-slate-500">
            <p className="mb-1 font-extrabold uppercase tracking-wider text-ink">Demo accounts</p>
            <p>Admin — <b>admin@travelora.com</b> / Admin@123</p>
            <p>Traveler — <b>sara@example.com</b> / User@123</p>
          </div>
        </motion.div>
      </div>

      {/* visual side */}
      <div className="relative hidden overflow-hidden lg:block">
        <motion.img
          initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
          src="https://images.pexels.com/photos/27099922/pexels-photo-27099922.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=900"
          alt="Maldives" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-ink/30" />
        <div className="absolute bottom-14 left-12 right-12">
          <p className="font-display text-4xl font-medium leading-tight text-white">
            “The world is a book —<br /><em className="text-gradient-gold italic">let&apos;s read it together.”</em>
          </p>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.3em] text-white/60">5,000+ happy travelers this year</p>
        </div>
      </div>
    </section>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginInner />
    </Suspense>
  );
}
