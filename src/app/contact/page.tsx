"use client";

import { useState } from "react";
import { Mail, Phone, MapPin, Send, Clock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { Field, Button, SectionTitle, Reveal, FAQ } from "@/components/ui";
import { api } from "@/services/api";
import { useToast } from "@/components/Providers";

const FAQS = [
  { q: "How do I book a tour with TRAVELORA?", a: "Choose your tour, pick a date and travelers, and submit the booking form. You'll receive a booking number instantly — our team confirms availability within 12 hours." },
  { q: "Can I cancel or reschedule my trip?", a: "Yes. Free cancellation up to 14 days before departure. Between 7–14 days a 20% fee applies. Rescheduling is always free once per booking." },
  { q: "Do you create custom / private itineraries?", a: "Absolutely — that's our specialty. Tell our designers your dates, budget and dreams, and receive a tailored proposal within 48 hours." },
  { q: "Are flights included in tour prices?", a: "Domestic flights and all ground transport are included. International flights are not, but our team can book them for you at partner rates." },
  { q: "Is travel insurance included?", a: "Yes — every booking includes comprehensive travel insurance covering medical, cancellation and luggage." },
];

export default function ContactPage() {
  const { push } = useToast();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/contact", form);
      push("success", "Message sent! Our team replies within 24 hours.");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err: unknown) {
      push("error", (err as { friendlyMessage?: string }).friendlyMessage || "Could not send your message.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        kicker="We're here for you"
        title="Let's plan something"
        italic="extraordinary"
        sub="Questions, custom trips, partnerships — drop us a line and a real travel expert will reply."
        image="https://images.pexels.com/photos/14814433/pexels-photo-14814433.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600"
      />

      <section className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
        <div className="grid gap-10 lg:grid-cols-[1fr_420px]">
          {/* form */}
          <Reveal>
            <form onSubmit={submit} className="space-y-5 rounded-[28px] bg-white p-7 shadow-card md:p-10">
              <h2 className="font-display text-3xl font-medium">Send us a message</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Your name"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field-input" placeholder="John Doe" /></Field>
                <Field label="Email"><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field-input" placeholder="you@email.com" /></Field>
              </div>
              <Field label="Subject"><input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="field-input" placeholder="Honeymoon in the Maldives…" /></Field>
              <Field label="Message">
                <textarea required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="field-input resize-none" placeholder="Tell us about your dream trip…" />
              </Field>
              <Button type="submit" disabled={busy} variant="primary" size="lg">
                {busy ? "Sending…" : <>Send Message <Send className="h-4 w-4" /></>}
              </Button>
            </form>
          </Reveal>

          {/* info + map */}
          <div className="space-y-5">
            {[
              { icon: Phone, label: "Call us", value: "+20 100 200 3000", sub: "24/7 traveler hotline" },
              { icon: Mail, label: "Email", value: "hello@travelora.com", sub: "Replies within 24h" },
              { icon: MapPin, label: "Headquarters", value: "Nile City Towers, Cairo", sub: "Corniche El Nil, Egypt" },
              { icon: Clock, label: "Office hours", value: "Sun – Thu, 9:00 – 18:00", sub: "GMT+2" },
            ].map((c, i) => (
              <Reveal key={c.label} delay={i * 0.06}>
                <div className="flex items-center gap-4 rounded-3xl bg-white p-5 shadow-card transition-transform duration-300 hover:-translate-y-1">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <c.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-400">{c.label}</p>
                    <p className="text-[15px] font-extrabold text-ink">{c.value}</p>
                    <p className="text-xs text-slate-400">{c.sub}</p>
                  </div>
                </div>
              </Reveal>
            ))}

            {/* map placeholder */}
            <Reveal delay={0.2}>
              <div className="relative h-56 overflow-hidden rounded-3xl bg-ink shadow-card">
                <div className="absolute inset-0 opacity-40"
                  style={{ backgroundImage: "radial-gradient(circle at 30% 40%, rgba(0,168,232,0.5) 0, transparent 40%), radial-gradient(circle at 70% 60%, rgba(244,185,66,0.35) 0, transparent 40%), linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)", backgroundSize: "auto, auto, 34px 34px, 34px 34px" }} />
                <span className="floaty absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[70%]">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold shadow-[0_0_0_10px_rgba(244,185,66,0.25)]">
                    <MapPin className="h-6 w-6 text-ink" />
                  </span>
                </span>
                <p className="absolute bottom-4 left-0 right-0 text-center text-xs font-bold uppercase tracking-[0.25em] text-white/60">Cairo · Dubai · Istanbul</p>
              </div>
            </Reveal>
          </div>
        </div>

        {/* FAQ */}
        <div className="mx-auto mt-24 max-w-3xl md:mt-32">
          <SectionTitle kicker="Good to know" title="Frequently asked" italic="questions" />
          <FAQ items={FAQS} />
        </div>
      </section>
    </>
  );
}
