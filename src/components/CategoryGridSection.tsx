"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";

export function CategoryGridSection() {
  const { db } = useSiteData();
  const allPublished = db.categories
    .filter((c) => c.status === "published")
    .sort((a, b) => a.order - b.order);

  const featuredCategories = allPublished.filter((c) => c.featured).slice(0, 6);
  const secondaryCategories = allPublished.filter(
    (c) => !featuredCategories.some((f) => f.id === c.id)
  );

  return (
    <section
      aria-label="Yedek Parça Kategorileri"
      className="relative bg-gradient-to-b from-white via-[#F6F6F8] to-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#E50914]">
              <span className="h-[2px] w-5 bg-[#E50914]" />
              12 Parça Grubu
            </span>
            <h2 className="font-display mt-1 text-[30px] leading-tight font-extrabold tracking-tight text-[#101114] sm:text-[38px]">
              Yedek Parça{" "}
              <span className="bg-gradient-to-r from-[#E50914] to-[#B80000] bg-clip-text text-transparent">
                Kategorileri
              </span>
            </h2>
            <p className="mt-1 text-xs text-zinc-600 sm:text-sm">
              Ağır vasıta araçlarınız için temel mekanik, elektrik ve gövde yedek parça gruplarını
              inceleyin.
            </p>
          </div>

          <Link
            href="/yedek-parcalar"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#101114] to-[#23262e] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:from-[#E50914] hover:to-[#B80000] sm:text-sm"
          >
            Tüm Kategorileri Gör
            <ArrowRight className="h-4 w-4 text-[#E50914] group-hover:text-white" />
          </Link>
        </div>

        {/* Primary 6 Featured Categories — Desktop: 6 cols; Mobile: 3 cols */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 lg:grid-cols-6">
          {featuredCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/yedek-parcalar?kategori=${encodeURIComponent(cat.slug)}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-[0_6px_20px_rgba(16,17,20,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#E50914]/60 hover:shadow-[0_16px_32px_rgba(229,9,20,0.14)]"
            >
              <div className="relative flex aspect-square w-full items-center justify-center bg-gradient-to-b from-[#FAFAFC] via-[#F2F3F6] to-[#E9EBEF] p-2.5 sm:p-4">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-contain drop-shadow-[0_6px_10px_rgba(16,17,20,0.12)] transition-transform duration-300 group-hover:scale-108"
                />
              </div>
              <div className="flex min-h-[44px] items-center justify-between gap-1 bg-gradient-to-r from-[#101114] via-[#1b1d24] to-[#101114] px-2 py-2 text-white transition-colors group-hover:from-[#1b080a] group-hover:via-[#2c0d11] group-hover:to-[#101114] sm:min-h-[48px] sm:px-3.5 sm:py-3">
                <span className="text-[10.5px] leading-tight font-bold tracking-tight sm:text-[12.5px]">
                  {cat.name}
                </span>
                <ArrowRight className="h-3 w-3 shrink-0 text-[#E50914] transition-transform duration-200 group-hover:translate-x-1 sm:h-4 sm:w-4" />
              </div>
            </Link>
          ))}
        </div>

        {/* Secondary 6 Categories Compact Strip */}
        {secondaryCategories.length > 0 && (
          <div className="mt-5 rounded-2xl border border-[#E4E4E7] bg-white/90 p-3.5 shadow-xs sm:p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Diğer Yedek Parça Grupları
              </span>
              <Link
                href="/yedek-parcalar"
                className="text-xs font-bold text-[#E50914] hover:underline"
              >
                Katalogda Filtrele →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              {secondaryCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/yedek-parcalar?kategori=${encodeURIComponent(cat.slug)}`}
                  className="group flex items-center gap-2.5 rounded-xl border border-[#E4E4E7] bg-gradient-to-r from-[#FAFAFC] to-white p-2 transition hover:border-[#E50914] hover:bg-white hover:shadow-sm"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F6] p-1">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="h-full w-full object-contain transition-transform group-hover:scale-105"
                    />
                  </div>
                  <span className="text-[11.5px] leading-tight font-bold text-[#101114] group-hover:text-[#E50914]">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
