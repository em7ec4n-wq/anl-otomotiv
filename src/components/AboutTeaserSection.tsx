"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";

export function AboutTeaserSection() {
  const { db } = useSiteData();

  return (
    <section
      aria-label="ANL Otomotiv Hakkında"
      className="bg-gradient-to-b from-[#F8F8FA] to-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 rounded-3xl border border-[#E4E4E7] bg-white p-5 shadow-[0_12px_36px_rgba(16,17,20,0.06)] sm:p-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#E50914]">
              <span className="h-[2px] w-5 bg-[#E50914]" />
              Kurumsal
            </span>
            <h2 className="font-display mt-1.5 text-[30px] leading-tight font-extrabold tracking-tight text-[#101114] sm:text-[36px]">
              {db.general.aboutHeading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-[15px]">
              {db.general.aboutText}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {[
                "Tır, kamyon ve çekici odaklı katalog",
                "Marka, model ve OEM ile hızlı arama",
                "Doğrudan WhatsApp ile fiyat & stok teyidi",
                "Şeffaf ve sade dijital parça talebi",
              ].map((point) => (
                <div
                  key={point}
                  className="flex items-center gap-2 rounded-xl border border-[#F0F0F3] bg-[#FAFAFC] px-3 py-2 text-xs font-semibold text-[#101114]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E50914]" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/hakkimizda"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#101114] to-[#23262e] px-5 py-3 text-xs font-bold text-white transition hover:from-[#E50914] hover:to-[#B80000] sm:text-sm"
              >
                Hakkımızda Detay
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/iletisim"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-5 py-3 text-xs font-bold text-[#101114] transition hover:border-[#E50914] hover:text-[#E50914] sm:text-sm"
              >
                İletişim Bilgileri
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#101114] shadow-lg">
              <img
                src="/images/anl/02-slider/02-orijinal-filo-desktop.webp"
                alt="ANL Otomotiv ağır vasıta tır filosu"
                loading="lazy"
                className="h-auto w-full object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
