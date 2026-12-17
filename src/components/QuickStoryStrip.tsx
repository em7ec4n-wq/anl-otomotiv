"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function QuickStoryStrip() {
  const { db, openWhatsApp } = useSiteData();

  const featuredCats = db.categories
    .filter((c) => c.status === "published" && c.featured)
    .sort((a, b) => a.order - b.order)
    .slice(0, 6);

  return (
    <section
      aria-label="Hızlı Erişim"
      className="border-b border-[#E4E4E7] bg-white py-3.5 sm:py-4"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex items-start gap-3.5 overflow-x-auto pb-1 sm:justify-center sm:gap-6">
          {/* 1. WhatsApp One-Tap Circle */}
          <button
            type="button"
            onClick={() => openWhatsApp()}
            className="group flex w-[72px] shrink-0 flex-col items-center text-center sm:w-[82px]"
          >
            <div className="flex h-[62px] w-[62px] items-center justify-center rounded-full bg-gradient-to-tr from-[#25D366] to-[#128C7E] p-[2.5px] shadow-sm transition-transform group-hover:scale-105 sm:h-[68px] sm:w-[68px]">
              <div className="flex h-full w-full items-center justify-center rounded-full bg-white">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#25D366] text-white sm:h-12 sm:w-12">
                  <WhatsAppIcon className="h-6 w-6" />
                </span>
              </div>
            </div>
            <span className="mt-1.5 text-[11px] leading-tight font-bold text-[#101114] group-hover:text-[#25D366]">
              WhatsApp Sor
            </span>
          </button>

          {/* 2..7 Featured Category Circles */}
          {featuredCats.map((cat) => (
            <Link
              key={cat.id}
              href={`/yedek-parcalar?kategori=${encodeURIComponent(cat.slug)}`}
              className="group flex w-[72px] shrink-0 flex-col items-center text-center sm:w-[82px]"
            >
              <div className="flex h-[62px] w-[62px] items-center justify-center rounded-full bg-gradient-to-tr from-[#E50914] to-[#B80000] p-[2.5px] shadow-sm transition-transform group-hover:scale-105 sm:h-[68px] sm:w-[68px]">
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#F5F5F5] p-2">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
              <span className="mt-1.5 text-[11px] leading-tight font-bold text-[#101114] group-hover:text-[#E50914]">
                {cat.name}
              </span>
            </Link>
          ))}

          {/* 8. Parça Talebi Circle */}
          <Link
            href="/parca-talebi"
            className="group flex w-[72px] shrink-0 flex-col items-center text-center sm:w-[82px]"
          >
            <div className="flex h-[62px] w-[62px] items-center justify-center rounded-full bg-gradient-to-tr from-[#101114] to-[#3f4451] p-[2.5px] shadow-sm transition-transform group-hover:scale-105 sm:h-[68px] sm:w-[68px]">
              <div className="flex h-full w-full items-center justify-center rounded-full bg-white">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#101114] text-white sm:h-12 sm:w-12">
                  <FileText className="h-5 w-5" />
                </span>
              </div>
            </div>
            <span className="mt-1.5 text-[11px] leading-tight font-bold text-[#101114] group-hover:text-[#E50914]">
              Parça Talebi
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
