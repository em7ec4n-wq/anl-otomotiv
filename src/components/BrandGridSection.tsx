"use client";

import Link from "next/link";
import { useSiteData } from "./SiteDataProvider";

export function BrandGridSection() {
  const { db } = useSiteData();
  const brands = db.brands
    .filter((b) => b.status === "published")
    .sort((a, b) => a.order - b.order);

  return (
    <section aria-label="Hizmet Verdiğimiz Araç Markaları" className="py-10 sm:py-12">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="font-display text-[28px] leading-tight font-extrabold tracking-tight text-[#101114] sm:text-[34px]">
            Hizmet Verdiğimiz{" "}
            <span className="text-[#E50914]">Araç Markaları</span>
          </h2>
          <p className="mt-1 text-xs text-zinc-600 sm:text-sm">
            Tır, kamyon ve çekici gruplarında yaygın ağır vasıta markalarına uygun yedek parça çözümleri.
          </p>
        </div>

        {/* Desktop: 8 columns side-by-side; Mobile: 4 columns x 2 rows */}
        <div className="grid grid-cols-4 gap-2 sm:gap-3 lg:grid-cols-8">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/markalar/${brand.slug}`}
              className="group flex flex-col items-center justify-between overflow-hidden rounded-xl border border-[#E4E4E7] bg-white p-2 text-center shadow-[0_2px_8px_rgba(16,17,20,0.03)] transition-all duration-200 hover:-translate-y-1 hover:border-[#E50914] hover:shadow-md sm:p-2.5"
            >
              <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-white">
                <img
                  src={brand.image}
                  alt={brand.name}
                  loading="lazy"
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="mt-2 flex min-h-[28px] w-full items-center justify-center border-t border-[#F5F5F5] pt-1.5 sm:min-h-[24px] sm:pt-2">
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
