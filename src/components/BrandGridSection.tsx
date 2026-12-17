"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";

export function BrandGridSection() {
  const { db } = useSiteData();
  const brands = db.brands
    .filter((b) => b.status === "published")
    .sort((a, b) => a.order - b.order);

  return (
    <section
      aria-label="Hizmet Verdiğimiz Araç Markaları"
      className="relative overflow-hidden bg-gradient-to-b from-white via-[#F9F9FB] to-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#E50914]">
              <span className="h-[2px] w-5 bg-[#E50914]" />
              Ağır Vasıta Markaları
            </span>
            <h2 className="font-display mt-1 text-[30px] leading-tight font-extrabold tracking-tight text-[#101114] sm:text-[38px]">
              Hizmet Verdiğimiz{" "}
              <span className="bg-gradient-to-r from-[#E50914] to-[#B80000] bg-clip-text text-transparent">
                Araç Markaları
              </span>
            </h2>
            <p className="mt-1 text-xs text-zinc-600 sm:text-sm">
              Tır, kamyon ve çekici gruplarında yaygın ağır vasıta markalarına uygun yedek parça
              çözümleri.
            </p>
          </div>

          <Link
            href="/markalar"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2 text-xs font-bold text-[#101114] shadow-xs transition hover:border-[#E50914] hover:text-[#E50914] sm:text-sm"
          >
            Tüm Markalar
            <ArrowUpRight className="h-4 w-4 text-[#E50914]" />
          </Link>
        </div>

        {/* Desktop: 8 columns side-by-side; Mobile: 4 columns x 2 rows */}
        <div className="grid grid-cols-4 gap-2 sm:gap-3.5 lg:grid-cols-8">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/markalar/${brand.slug}`}
              className="group relative flex flex-col items-center justify-between overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white p-2 text-center shadow-[0_4px_14px_rgba(16,17,20,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#E50914]/60 hover:shadow-[0_14px_28px_rgba(229,9,20,0.12)] sm:p-2.5"
            >
              {/* Top hover accent bar */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#E50914] to-[#B80000] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
              <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-white to-[#F7F7F9] p-1">
                <img
                  src={brand.image}
                  alt={brand.name}
                  loading="lazy"
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-108"
                />
              </div>
              <div className="mt-2 flex min-h-[28px] w-full items-center justify-center border-t border-[#F2F2F5] pt-1.5 sm:min-h-[26px] sm:pt-2">
                <span className="font-display block text-[10.5px] leading-[1.1] font-extrabold uppercase tracking-wide text-[#101114] transition-colors group-hover:text-[#E50914] sm:text-[13.5px]">
                  {brand.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
