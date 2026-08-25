"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Mail, Lock, Plane, User, Phone, ArrowRight } from "lucide-react";
import { Field, Button } from "@/components/ui";
import { useAuth, useToast } from "@/components/Providers";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const { push } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [busy, setBusy] = useState(false);
  const setF = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      push("error", "Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const u = await register(form);
      push("success", `Welcome to TRAVELORA, ${u.name.split(" ")[0]}!`);
      router.push("/dashboard");
    } catch (err: unknown) {
      push("error", (err as { friendlyMessage?: string }).friendlyMessage || "Registration failed.");
    } finally {
      setBusy(false);
    }
  };

  const inputCls = "field-input !pl-11";

  return (
    <section className="grid min-h-screen lg:grid-cols-2">
      {/* visual side */}
      <div className="relative hidden overflow-hidden lg:block">
        <motion.img
          initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
          src="https://images.pexels.com/photos/30370450/pexels-photo-30370450.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=900"
          alt="Cappadocia balloons" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-ink/30" />
        <div className="absolute bottom-14 left-12 right-12">
          <p className="font-display text-4xl font-medium leading-tight text-white">
            Join a community of<br /><em className="text-gradient-gold italic">modern explorers</em>
          </p>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.3em] text-white/60">Members save on every journey</p>
        </div>
      </div>

      {/* form side */}
      <div className="flex items-center justify-center bg-cream px-6 pb-16 pt-32 lg:pt-16">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md">
          <Link href="/" className="mb-10 flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-gold"><Plane className="h-5 w-5" /></span>
            <span className="font-display text-xl font-semibold tracking-[0.14em]">TRAVEL<span className="text-primary">ORA</span></span>
          </Link>

          <h1 className="font-display text-[clamp(2rem,4vw,3rem)] font-medium leading-tight">Create your <em className="italic text-primary">account</em></h1>
          <p className="mt-3 text-sm text-slate-500">One account for bookings, favorites, reviews and member-only deals.</p>

          <form onSubmit={submit} className="mt-9 space-y-4.5">
            <Field label="Full name">
              <div className="relative">
                <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input required value={form.name} onChange={(e) => setF("name", e.target.value)} className={inputCls} placeholder="John Doe" />
              </div>
            </Field>
            <Field label="Email address">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input required type="email" autoComplete="email" value={form.email} onChange={(e) => setF("email", e.target.value)} className={inputCls} placeholder="you@email.com" />
              </div>
            </Field>
            <Field label="Phone (optional)">
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input value={form.phone} onChange={(e) => setF("phone", e.target.value)} className={inputCls} placeholder="+1 555 000 0000" />
              </div>
            </Field>
            <div className="grid gap-4.5 sm:grid-cols-2">
              <Field label="Password">
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input required type="password" minLength={6} autoComplete="new-password" value={form.password} onChange={(e) => setF("password", e.target.value)} className={inputCls} placeholder="Min. 6 characters" />
                </div>
              </Field>
              <Field label="Confirm password">
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input required type="password" autoComplete="new-password" value={form.confirmPassword} onChange={(e) => setF("confirmPassword", e.target.value)} className={inputCls} placeholder="Repeat password" />
                </div>
              </Field>
            </div>
            <div className="pt-2">
              <Button type="submit" disabled={busy} variant="primary" size="lg" className="w-full">
                {busy ? "Creating account…" : <>Create Account <ArrowRight className="h-4 w-4" /></>}
              </Button>
            </div>
          </form>

          <p className="mt-7 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link href="/login" className="font-extrabold text-primary hover:underline">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
