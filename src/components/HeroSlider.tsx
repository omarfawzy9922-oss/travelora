"use client";

import { useState } from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation, EffectFade } from "swiper/modules";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, ArrowRight, ArrowLeft } from "lucide-react";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/effect-fade";

const SLIDES = [
  { name: "Egypt", country: "Giza & The Nile", price: 649, img: "https://images.pexels.com/photos/15127135/pexels-photo-15127135.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600", desc: "Seven wonders, one river — stand where pharaohs once ruled." },
  { name: "Dubai", country: "United Arab Emirates", price: 1299, img: "https://images.pexels.com/photos/19664340/pexels-photo-19664340.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600", desc: "Where the desert meets the skyline of tomorrow." },
  { name: "Maldives", country: "Indian Ocean", price: 2699, img: "https://images.pexels.com/photos/3293192/pexels-photo-3293192.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600", desc: "Overwater calm in the bluest water on Earth." },
  { name: "Paris", country: "France", price: 899, img: "https://images.pexels.com/photos/16998649/pexels-photo-16998649.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600", desc: "An everlasting love affair in the city of light." },
  { name: "Switzerland", country: "The Alps", price: 2299, img: "https://images.pexels.com/photos/35309605/pexels-photo-35309605.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600", desc: "Peaks, lakes and the world's most beautiful railways." },
  { name: "Bali", country: "Indonesia", price: 1199, img: "https://images.pexels.com/photos/27306497/pexels-photo-27306497.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600", desc: "Temples, jungles and the island rhythm of the gods." },
  { name: "Cappadocia", country: "Turkey", price: 1099, img: "https://images.pexels.com/photos/14814433/pexels-photo-14814433.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600", desc: "A hundred balloons painting the sunrise sky." },
];

export default function HeroSlider() {
  const [active, setActive] = useState(0);

  return (
    <div className="hero-swiper group/slider relative h-[82vh] min-h-[540px] w-full overflow-hidden rounded-none md:rounded-[36px] md:shadow-luxe">
      <Swiper
        modules={[Autoplay, Pagination, Navigation, EffectFade]}
        effect="fade"
        speed={1100}
        autoplay={{ delay: 5200, disableOnInteraction: false }}
        loop
        pagination={{ clickable: true }}
        navigation={{ prevEl: ".slide-prev", nextEl: ".slide-next" }}
        onSlideChange={(s) => setActive(s.realIndex)}
        className="h-full w-full"
      >
        {SLIDES.map((s, i) => (
          <SwiperSlide key={s.name} className={i === active ? "kenburns-active" : ""}>
            <div className="relative h-full w-full overflow-hidden">
              <img src={s.img} alt={s.name} className="kenburns-img h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-ink/30" />

              {/* content overlay */}
              <div className="absolute inset-x-0 bottom-0 px-[clamp(1.5rem,6vw,6rem)] pb-24 md:pb-28">
                <AnimatePresence mode="wait">
                  {i === active && (
                    <motion.div
                      key={s.name}
                      initial="hidden" animate="show"
                      transition={{ staggerChildren: 0.1, delayChildren: 0.15 }}
                    >
                      <motion.p
                        variants={{ hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0 } }}
                        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                        className="mb-3 flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.3em] text-gold"
                      >
                        <MapPin className="h-4 w-4" /> {s.country}
                      </motion.p>
                      <motion.h3
                        variants={{ hidden: { opacity: 0, y: 34 }, show: { opacity: 1, y: 0 } }}
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                        className="font-display text-[clamp(2.8rem,7vw,5.5rem)] font-medium leading-none text-white"
                      >
                        {s.name}
                      </motion.h3>
                      <motion.p
                        variants={{ hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0 } }}
                        transition={{ duration: 0.7 }}
                        className="mt-4 max-w-md text-[15px] text-white/75"
                      >
                        {s.desc}
                      </motion.p>
                      <motion.div
                        variants={{ hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0 } }}
                        transition={{ duration: 0.7 }}
                        className="mt-7 flex flex-wrap items-center gap-5"
                      >
                        <Link href={`/tours?q=${encodeURIComponent(s.country === "United Arab Emirates" ? "Dubai" : s.name === "Cappadocia" ? "Turkey" : s.name)}`}
                          className="btn-shine group inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-[13px] font-extrabold text-ink transition hover:bg-gold">
                          Discover {s.name}
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                        <span className="text-sm font-semibold text-white/80">
                          from <span className="font-display text-2xl text-gold">${s.price}</span>
                        </span>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* arrows */}
      <div className="absolute bottom-9 right-6 z-20 flex gap-2.5 md:right-12">
        <button aria-label="Previous"
          className="slide-prev flex h-12 w-12 items-center justify-center rounded-full border border-white/30 text-white backdrop-blur transition hover:border-gold hover:bg-gold hover:text-ink">
          <ArrowLeft className="h-4.5 w-4.5" />
        </button>
        <button aria-label="Next"
          className="slide-next flex h-12 w-12 items-center justify-center rounded-full border border-white/30 text-white backdrop-blur transition hover:border-gold hover:bg-gold hover:text-ink">
          <ArrowRight className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* index */}
      <div className="absolute right-6 top-8 z-20 hidden text-right md:right-12 md:block">
        <span className="font-display text-5xl font-medium text-white/90">{String(active + 1).padStart(2, "0")}</span>
        <span className="text-white/45"> / {String(SLIDES.length).padStart(2, "0")}</span>
      </div>
    </div>
  );
}
