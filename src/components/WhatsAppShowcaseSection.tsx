"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardCheck, MessageSquareText } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

const STEPS = [
  {
    num: "01",
    title: "1. Yazın",
    desc: "İhtiyacınızı bize iletin.",
    icon: MessageSquareText,
    badgeBg: "from-[#25D366] to-[#1ab857]",
  },
  {
    num: "02",
    title: "2. Kontrol Edelim",
    desc: "Aradığınız parçayı değerlendirelim.",
    icon: ClipboardCheck,
    badgeBg: "from-[#E50914] to-[#B80000]",
  },
  {
    num: "03",
    title: "3. Bilgilendirelim",
    desc: "Fiyat ve stok bilgisi paylaşalım.",
    icon: CheckCircle2,
    badgeBg: "from-[#101114] to-[#2d313b]",
  },
];

export function WhatsAppShowcaseSection() {
  const { openWhatsApp } = useSiteData();

  return (
    <section aria-label="WhatsApp İletişim Vitrini" className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-[24px] bg-gradient-to-br from-[#25D366]/25 via-[#E4E4E7] to-[#E50914]/25 p-[1.5px] shadow-[0_18px_45px_rgba(16,17,20,0.08)]">
          <div className="overflow-hidden rounded-[22.5px] bg-gradient-to-br from-white via-[#FAFAFC] to-[#F3F4F6]">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Image: Ford F-MAX on the road */}
              <div className="relative min-h-[220px] overflow-hidden bg-[#101114] lg:col-span-5 lg:min-h-[340px]">
                <img
                  src="/images/anl/06-whatsapp/ford-fmax-iletisim.webp"
                  alt="Yolda ilerleyen Ford F-MAX çekici"
                  loading="lazy"
                  className="h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 hidden w-24 bg-gradient-to-l from-white via-white/50 to-transparent lg:block"
                />
                <div className="absolute bottom-4 left-4 rounded-xl border border-white/15 bg-black/60 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md">
                  ANL Otomotiv • Doğrudan Parça Desteği
                </div>
              </div>

              {/* Right Text & 3-Step Process */}
              <div className="flex flex-col justify-center p-5 sm:p-7 lg:col-span-7 lg:p-9">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#25D366]/12 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#15803d]">
                  <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
                  Hızlı WhatsApp Süreci
                </span>

                <h2 className="font-display mt-2.5 text-[30px] leading-[1.05] font-extrabold tracking-tight text-[#101114] sm:text-[38px]">
                  Yedek Parça Talebinizi{" "}
                  <span className="bg-gradient-to-r from-[#E50914] to-[#B80000] bg-clip-text text-transparent">
                    WhatsApp&apos;tan Kolayca İletin
                  </span>
                </h2>
                <p className="mt-2 max-w-xl text-xs leading-relaxed text-zinc-600 sm:text-sm">
                  Aradığınız parça için araç bilgisi veya OEM numarasını paylaşın; fiyat ve stok
                  bilgisi için size doğrudan dönüş yapalım.
                </p>

                {/* 3-Step Horizontal Flow */}
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {STEPS.map((step, idx) => {
                    const Icon = step.icon;
                    return (
                      <div
                        key={step.num}
                        className="relative flex flex-col items-start rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-xs transition hover:border-[#E50914]/40 hover:shadow-sm"
                      >
                        <div className="flex w-full items-center justify-between">
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${step.badgeBg} text-white shadow-sm`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <span className="font-display text-2xl font-extrabold text-zinc-200">
                            {step.num}
                          </span>
                        </div>
                        <h3 className="mt-3 text-sm font-bold text-[#101114]">{step.title}</h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-zinc-600">{step.desc}</p>
                        {idx < STEPS.length - 1 && (
                          <ArrowRight
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 -right-3 z-10 hidden h-4 w-4 -translate-y-1/2 text-[#E50914] sm:block"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openWhatsApp()}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#25D366] to-[#1ab857] px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(37,211,102,0.34)] transition hover:brightness-105"
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                    WhatsApp&apos;tan Yaz
                  </button>

                  <Link
                    href="/parca-talebi"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-5 py-3.5 text-sm font-bold text-[#101114] transition hover:border-[#E50914] hover:text-[#E50914]"
                  >
                    Parça Talep Formu
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
