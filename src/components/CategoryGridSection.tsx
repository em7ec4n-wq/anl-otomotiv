"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";

export function CategoryGridSection() {
  const { db } = useSiteData();
  const featuredCategories = db.categories
    .filter((c) => c.status === "published" && c.featured)
    .sort((a, b) => a.order - b.order)
    .slice(0, 6);

  return (
    <section aria-label="Yedek Parça Kategorileri" className="pb-10 sm:pb-14">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[28px] leading-tight font-extrabold tracking-tight text-[#101114] sm:text-[34px]">
              Yedek Parça <span className="text-[#E50914]">Kategorileri</span>
            </h2>
            <p className="mt-1 text-xs text-zinc-600 sm:text-sm">
              Ağır vasıta araçlarınız için temel yedek parça gruplarını inceleyin.
            </p>
          </div>

          <Link
            href="/yedek-parcalar"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-bold text-[#101114] transition hover:border-[#E50914] hover:text-[#E50914] sm:text-sm"
          >
            Tüm Kategorileri Gör
            <ArrowRight className="h-4 w-4 text-[#E50914]" />
          </Link>
        </div>

        {/* Desktop: 6 columns; Mobile: 3 columns */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 lg:grid-cols-6">
          {featuredCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/yedek-parcalar?kategori=${encodeURIComponent(cat.slug)}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-[0_2px_10px_rgba(16,17,20,0.04)] transition-all duration-200 hover:-translate-y-1 hover:border-[#E50914] hover:shadow-md"
            >
              <div className="flex aspect-square w-full items-center justify-center bg-[#F5F5F5]/75 p-2.5 sm:p-3.5">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex min-h-[42px] items-center justify-between gap-1 bg-gradient-to-r from-[#101114] to-[#24262c] px-2 py-2 text-white sm:min-h-[46px] sm:px-3.5 sm:py-3">
                <span className="text-[10.5px] leading-tight font-bold tracking-tight sm:text-[12.5px]">
                  {cat.name}
                </span>
                <ArrowRight className="h-3 w-3 shrink-0 text-[#E50914] transition-transform group-hover:translate-x-0.5 sm:h-4 sm:w-4" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
