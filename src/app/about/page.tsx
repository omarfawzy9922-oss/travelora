"use client";

import { motion } from "framer-motion";
import { Target, Eye, HeartHandshake, Globe2, Award, Users2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { SectionTitle, Reveal, Counter, Button } from "@/components/ui";
import { ArrowRight } from "lucide-react";

const TIMELINE = [
  { year: "2012", title: "A compass and a dream", text: "TRAVELORA is born in a tiny Cairo office with two people and one belief — travel changes people." },
  { year: "2015", title: "10,000 travelers", text: "Our community crosses five digits. We open offices in Dubai and Istanbul." },
  { year: "2019", title: "World Travel Award", text: "Named the region's leading boutique travel agency for tailor-made journeys." },
  { year: "2022", title: "50 countries", text: "From the Maldives to Kyoto — our curated network now spans six continents." },
  { year: "2026", title: "The concierge era", text: "AI-assisted travel design meets human expertise. Every trip, a masterpiece." },
];

const TEAM = [
  { name: "Omar Hassan", role: "Founder & CEO", ini: "OH" },
  { name: "Sara Ahmed", role: "Head of Experiences", ini: "SA" },
  { name: "James Miller", role: "Travel Design Lead", ini: "JM" },
  { name: "Layla Karim", role: "Customer Happiness", ini: "LK" },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        kicker="Our story"
        title="We don't sell trips."
        italic="We craft memories"
        sub="Since 2012, TRAVELORA has been turning wanderlust into lifelong stories for travelers across the globe."
        image="https://images.pexels.com/photos/15127207/pexels-photo-15127207.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600"
      />

      {/* story split */}
      <section className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 md:py-32">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="relative">
              <div className="img-card overflow-hidden rounded-[32px] shadow-luxe">
                <img src="https://images.pexels.com/photos/30370450/pexels-photo-30370450.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200"
                  alt="Cappadocia" className="h-[460px] w-full object-cover" />
              </div>
              <motion.div
                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.25, duration: 0.8 }}
                className="glass absolute -bottom-8 -right-4 rounded-3xl p-6 shadow-luxe md:right-[-30px]"
              >
                <p className="font-display text-4xl font-semibold text-ink"><Counter to={14} suffix="+" /></p>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Years of crafting journeys</p>
              </motion.div>
            </div>
          </Reveal>
          <div>
            <SectionTitle
              align="left"
              kicker="Who we are"
              title="A team obsessed with"
              italic="the details"
            />
            <Reveal delay={0.1}>
              <p className="-mt-4 text-[15px] leading-[1.9] text-slate-600">
                Every itinerary is scouted in person by our travel designers — the sunrise viewpoints, the family-run
                restaurants, the guides who feel like old friends. We handle visas, transfers, tables and surprises,
                so you can simply live the moment.
              </p>
            </Reveal>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { icon: Globe2, v: 52, s: "+", l: "Countries" },
                { icon: Users2, v: 5000, s: "+", l: "Travelers" },
                { icon: Award, v: 12, s: "", l: "Industry awards" },
              ].map((x) => (
                <Reveal key={x.l}>
                  <div className="rounded-2xl bg-white p-5 text-center shadow-card">
                    <x.icon className="mx-auto mb-2.5 h-5 w-5 text-primary" />
                    <p className="font-display text-3xl font-semibold"><Counter to={x.v} suffix={x.s} /></p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">{x.l}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* mission / vision / values */}
      <section className="bg-ink py-24 text-white md:py-32">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10">
          <SectionTitle dark kicker="What drives us" title="Mission, vision" italic="& values" />
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { icon: Target, title: "Mission", text: "To make extraordinary travel effortless — personal, honest and beautifully organized, for every kind of traveler." },
              { icon: Eye, title: "Vision", text: "A world where anyone can stand beneath the aurora or beside a pyramid and feel like it was arranged just for them." },
              { icon: HeartHandshake, title: "Values", text: "Transparency in pricing, respect for local cultures, safety without compromise, and wonder in every detail." },
            ].map((c, i) => (
              <Reveal key={c.title} delay={i * 0.1}>
                <div className="group h-full rounded-[28px] border border-white/10 bg-white/[0.05] p-8 transition-all duration-500 hover:border-gold/40 hover:bg-white/[0.09]">
                  <span className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gold/15 text-gold transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6">
                    <c.icon className="h-7 w-7" />
                  </span>
                  <h3 className="font-display text-2xl font-medium">{c.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/60">{c.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* timeline */}
      <section className="mx-auto max-w-[1000px] px-5 py-24 md:px-10 md:py-32">
        <SectionTitle kicker="Milestones" title="The journey" italic="so far" />
        <div className="relative">
          <span className="absolute left-[7px] top-2 h-[calc(100%-16px)] w-px bg-slate-200 md:left-1/2" />
          {TIMELINE.map((t, i) => (
            <Reveal key={t.year} delay={0.05}>
              <div className={`relative mb-10 flex gap-8 pl-10 md:w-1/2 md:pl-0 ${i % 2 ? "md:ml-auto md:pl-12" : "md:pr-12 md:text-right"}`}>
                <span className={`absolute left-0 top-2 h-[15px] w-[15px] rounded-full border-4 border-gold bg-white md:left-auto ${i % 2 ? "md:-left-[8px]" : "md:-right-[7px]"}`} />
                <div>
                  <p className="font-display text-3xl font-semibold text-primary">{t.year}</p>
                  <h3 className="mt-1 text-lg font-extrabold">{t.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{t.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* team */}
      <section className="bg-white py-24 md:py-32">
        <div className="mx-auto max-w-[1200px] px-5 md:px-10">
          <SectionTitle kicker="The people" title="Meet the" italic="explorers" sub="The humans behind your happiest memories." />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((m, i) => (
              <Reveal key={m.name} delay={i * 0.08}>
                <motion.div whileHover={{ y: -8 }} className="group rounded-[26px] bg-cream p-8 text-center shadow-card transition-shadow hover:shadow-luxe">
                  <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-ink font-display text-3xl font-semibold text-gold transition-transform duration-500 group-hover:scale-105">
                    {m.ini}
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold">{m.name}</h3>
                  <p className="mt-1 text-xs font-bold uppercase tracking-widest text-slate-400">{m.role}</p>
                </motion.div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-14 text-center">
            <Button href="/contact" variant="gold" size="lg">Work with us <ArrowRight className="h-4 w-4" /></Button>
          </Reveal>
        </div>
      </section>
    </>
  );
}
