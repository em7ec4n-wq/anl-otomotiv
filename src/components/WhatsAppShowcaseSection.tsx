"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardCheck, MessageSquareText } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

const STEPS = [
  {
    num: "1",
    title: "1. Yazın",
    desc: "İhtiyacınızı bize iletin.",
    icon: MessageSquareText,
    color: "text-[#25D366] bg-[#25D366]/12",
  },
  {
    num: "2",
    title: "2. Kontrol Edelim",
    desc: "Aradığınız parçayı değerlendirelim.",
    icon: ClipboardCheck,
    color: "text-[#E50914] bg-[#E50914]/10",
  },
  {
    num: "3",
    title: "3. Bilgilendirelim",
    desc: "Fiyat ve stok bilgisi paylaşalım.",
    icon: CheckCircle2,
    color: "text-[#E50914] bg-[#E50914]/10",
  },
];

export function WhatsAppShowcaseSection() {
  const { openWhatsApp } = useSiteData();

  return (
    <section aria-label="WhatsApp İletişim Vitrini" className="pb-10 sm:pb-14">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-[0_8px_30px_rgba(16,17,20,0.06)]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Image: Ford F-MAX on the road */}
            <div className="relative min-h-[210px] overflow-hidden bg-[#101114] lg:col-span-5 lg:min-h-[300px]">
              <img
                src="/images/anl/06-whatsapp/ford-fmax-iletisim.webp"
                alt="Yolda ilerleyen Ford F-MAX çekici"
                loading="lazy"
                className="h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 hidden w-20 bg-gradient-to-l from-white to-transparent lg:block"
              />
            </div>

            {/* Right Text & 3-Step Process */}
            <div className="flex flex-col justify-center p-5 sm:p-7 lg:col-span-7 lg:p-8">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                <div className="max-w-md">
                  <h2 className="font-display text-[28px] leading-[1.08] font-extrabold tracking-tight text-[#101114] sm:text-[34px]">
                    Yedek Parça Talebinizi{" "}
                    <span className="text-[#E50914]">
                      WhatsApp&apos;tan Kolayca İletin
                    </span>
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-600 sm:text-sm">
                    Aradığınız parça için araç bilgisi veya OEM numarasını paylaşın; fiyat ve stok
                    bilgisi için size doğrudan dönüş yapalım.
                  </p>
                </div>
              </div>

              {/* 3-Step Horizontal Flow */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {STEPS.map((step, idx) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={step.num}
                      className="relative flex flex-col items-start rounded-xl border border-[#E4E4E7] bg-[#F5F5F5]/65 p-3.5"
                    >
                      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${step.color}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-2.5 text-sm font-bold text-[#101114]">{step.title}</h3>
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
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openWhatsApp()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1ebe5d]"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  WhatsApp&apos;tan Yaz
                </button>

                <Link
                  href="/parca-talebi"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-4 py-3 text-sm font-bold text-[#101114] transition hover:border-[#E50914] hover:text-[#E50914]"
                >
                  Parça Talep Formu
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
