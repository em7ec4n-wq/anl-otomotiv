"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Search, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function HeroSlider() {
  const { db, openWhatsApp } = useSiteData();
  const slides = db.slides
    .filter((s) => s.status === "published")
    .sort((a, b) => a.order - b.order);

  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const total = slides.length;

  const goNext = useCallback(() => {
    setCurrent((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (total <= 1 || paused || reducedMotion) return;
    const timer = window.setInterval(goNext, 7000);
    return () => window.clearInterval(timer);
  }, [total, paused, reducedMotion, goNext]);

  if (total === 0) return null;

  const activeIndex = current % total;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40) {
      if (delta > 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  return (
    <section
      aria-label="Öne çıkan tanıtım slider"
      className="relative w-full overflow-hidden bg-[#101114] text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top thin red gradient accent line */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-[#101114] via-[#E50914] to-[#101114]"
      />

      {/* DESKTOP SLIDER */}
      <div className="relative hidden h-[470px] w-full md:block lg:h-[520px]">
        {slides.map((slide, idx) => {
          const active = idx === activeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!active}
              className={`absolute inset-0 transition-opacity ${
                reducedMotion ? "duration-0" : "duration-700 ease-in-out"
              } ${active ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"}`}
            >
              {/* Background Image */}
              {slide.layoutVariant === "road-right" ? (
                <div className="absolute inset-0 bg-[#101114]">
                  <img
                    src={slide.desktopImage}
                    alt={`${slide.titleLine1} ${slide.titleHighlight}`}
                    className="absolute top-0 right-0 h-full w-[65%] object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#101114] via-[#101114]/92 via-42% to-transparent" />
                </div>
              ) : slide.layoutVariant === "original-fleet" ? (
                <div className="absolute inset-0 bg-[#101114]">
                  <img
                    src={slide.desktopImage}
                    alt={`${slide.titleLine1} ${slide.titleHighlight}`}
                    className="absolute top-0 right-0 h-full w-[68%] object-contain object-right pr-6"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#101114] via-[#101114]/94 via-38% to-transparent" />
                </div>
              ) : (
                <div className="absolute inset-0 bg-[#101114]">
                  <img
                    src={slide.desktopImage}
                    alt={`${slide.titleLine1} ${slide.titleHighlight}`}
                    className="h-full w-full object-cover object-right"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#101114]/95 via-[#101114]/55 via-40% to-transparent" />
                </div>
              )}

              {/* Subtle bottom vignette & red atmospheric glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#101114] via-[#101114]/40 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#E50914]/25 blur-[90px]"
              />

              {/* Foreground HTML Content */}
              <div className="relative z-10 mx-auto flex h-full max-w-[1280px] items-center px-12 lg:px-16">
                <div className="max-w-[480px] pb-8">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E50914]" />
                    <span className="font-display text-xs font-bold uppercase tracking-[0.2em] text-zinc-100">
                      {slide.eyebrow}
                    </span>
                  </div>

                  <h1 className="font-display text-[48px] leading-[1.0] font-extrabold tracking-tight text-white lg:text-[60px]">
                    <span className="block">{slide.titleLine1}</span>
                    <span className="block bg-gradient-to-r from-[#ff2a36] via-[#E50914] to-[#ff4d57] bg-clip-text text-transparent">
                      {slide.titleHighlight}
                    </span>
                  </h1>

                  <p className="mt-4 max-w-[420px] text-[15.5px] leading-relaxed text-zinc-200/95">
                    {slide.description}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    {slide.ctaType === "whatsapp" ? (
                      <button
                        type="button"
                        onClick={() => openWhatsApp()}
                        className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#25D366] to-[#1ab857] px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_28px_rgba(37,211,102,0.38)] transition hover:brightness-110"
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                        {slide.ctaLabel}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : slide.ctaType === "anchor" ? (
                      <a
                        href={slide.ctaHref}
                        className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#E50914] to-[#B80000] px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_28px_rgba(229,9,20,0.45)] transition hover:brightness-110"
                      >
                        <Search className="h-4 w-4" />
                        {slide.ctaLabel}
                        <ArrowRight className="h-4 w-4" />
                      </a>
                    ) : (
                      <Link
                        href={slide.ctaHref}
                        className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#E50914] to-[#B80000] px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_28px_rgba(229,9,20,0.45)] transition hover:brightness-110"
                      >
                        {slide.ctaLabel}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}

                    <Link
                      href="/parca-talebi"
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white/40 hover:bg-white/15"
                    >
                      Parça Talebi
                    </Link>
                  </div>

                  {/* Quick Feature Pills inside Hero */}
                  <div className="mt-6 flex flex-wrap items-center gap-4 text-[12px] font-medium text-zinc-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="h-3.5 w-3.5 text-[#E50914]" />
                      8 Ağır Vasıta Markası
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#E50914]" />
                      OEM &amp; Şasi ile Teyit
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-[#25D366]" />
                      Hızlı WhatsApp Desteği
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Prev / Next Arrows */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => {
                setPaused(true);
                goPrev();
              }}
              aria-label="Önceki slayt"
              className="absolute top-1/2 left-4 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-md transition hover:border-[#E50914] hover:bg-[#E50914]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setPaused(true);
                goNext();
              }}
              aria-label="Sonraki slayt"
              className="absolute top-1/2 right-4 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-md transition hover:border-[#E50914] hover:bg-[#E50914]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Desktop Dots */}
        {total > 1 && (
          <div className="absolute right-0 bottom-14 left-0 z-20 flex items-center justify-center gap-2.5">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setPaused(true);
                  setCurrent(idx);
                }}
                aria-label={`Slayt ${idx + 1}`}
                aria-current={idx === activeIndex ? "true" : undefined}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  idx === activeIndex
                    ? "w-8 bg-gradient-to-r from-[#E50914] to-[#ff3b47] shadow-[0_0_12px_rgba(229,9,20,0.7)]"
                    : "w-2.5 bg-white/50 hover:bg-white"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* MOBILE SLIDER */}
      <div className="relative block bg-gradient-to-b from-[#101114] via-[#15171c] to-[#101114] pt-5 pb-12 md:hidden">
        {slides.map((slide, idx) => {
          const active = idx === activeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!active}
              className={`transition-opacity ${
                reducedMotion ? "duration-0" : "duration-500"
              } ${active ? "block opacity-100" : "hidden opacity-0"}`}
            >
              <div className="px-4 text-center">
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E50914]" />
                  <span className="font-display text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-200">
                    {slide.eyebrow}
                  </span>
                </div>
                <h1 className="font-display text-[34px] leading-[1.02] font-extrabold tracking-tight text-white">
                  {slide.titleLine1}{" "}
                  <span className="block bg-gradient-to-r from-[#ff2a36] to-[#E50914] bg-clip-text text-transparent">
                    {slide.titleHighlight}
                  </span>
                </h1>
                <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-zinc-300">
                  {slide.description}
                </p>
              </div>

              <div className="mt-3 px-2">
                <img
                  src={slide.mobileImage}
                  alt={`${slide.titleLine1} ${slide.titleHighlight}`}
                  className="mx-auto max-h-[200px] w-full object-contain"
                />
              </div>

              <div className="mt-3.5 flex justify-center gap-2.5 px-4">
                {slide.ctaType === "whatsapp" ? (
                  <button
                    type="button"
                    onClick={() => openWhatsApp()}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#25D366] to-[#1ab857] px-5 py-2.5 text-xs font-bold text-white shadow-md"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    {slide.ctaLabel}
                  </button>
                ) : slide.ctaType === "anchor" ? (
                  <a
                    href={slide.ctaHref}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E50914] to-[#B80000] px-5 py-2.5 text-xs font-bold text-white shadow-md"
                  >
                    <Search className="h-3.5 w-3.5" />
                    {slide.ctaLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <Link
                    href={slide.ctaHref}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E50914] to-[#B80000] px-5 py-2.5 text-xs font-bold text-white shadow-md"
                  >
                    {slide.ctaLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}

        {/* Mobile Dots */}
        {total > 1 && (
          <div className="mt-4 flex items-center justify-center gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setPaused(true);
                  setCurrent(idx);
                }}
                aria-label={`Slayt ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === activeIndex ? "w-6 bg-[#E50914]" : "w-2 bg-white/45"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
