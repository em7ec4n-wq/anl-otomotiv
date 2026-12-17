"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, HelpCircle } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";

interface FaqAccordionSectionProps {
  limit?: number;
  showAllLink?: boolean;
}

export function FaqAccordionSection({
  limit,
  showAllLink = true,
}: FaqAccordionSectionProps) {
  const { db } = useSiteData();
  const [openId, setOpenId] = useState<string | null>(null);

  const items = db.faqs
    .filter((f) => f.status === "published")
    .sort((a, b) => a.order - b.order);

  const visibleItems = limit ? items.slice(0, limit) : items;

  if (visibleItems.length === 0) return null;

  return (
    <section aria-label="Sıkça Sorulan Sorular" className="pb-12 sm:pb-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[28px] leading-tight font-extrabold tracking-tight text-[#101114] sm:text-[34px]">
              Sıkça Sorulan <span className="text-[#E50914]">Sorular</span>
            </h2>
          </div>

          {showAllLink && (
            <Link
              href="/sikca-sorulan-sorular"
              className="rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-bold text-[#101114] transition hover:border-[#E50914] hover:text-[#E50914] sm:text-sm"
            >
              Tüm Soruları Gör
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
          {visibleItems.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className={`overflow-hidden rounded-xl border transition-colors ${
                  isOpen
                    ? "border-[#E50914]/40 bg-white shadow-sm"
                    : "border-[#E4E4E7] bg-white hover:border-zinc-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
                >
                  <span className="flex items-center gap-2.5">
                    <HelpCircle className="h-4 w-4 shrink-0 text-[#E50914]" />
                    <span className="text-sm font-bold text-[#101114]">{faq.question}</span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#E50914]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#F5F5F5] px-4 pt-3 pb-4 text-xs leading-relaxed text-zinc-600 sm:text-sm">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
