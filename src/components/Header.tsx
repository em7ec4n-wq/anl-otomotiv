"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Ana Sayfa", href: "/" },
  { label: "Markalar", href: "/markalar" },
  { label: "Yedek Parçalar", href: "/yedek-parcalar" },
  { label: "Hakkımızda", href: "/hakkimizda" },
  { label: "Sıkça Sorulan Sorular", href: "/sikca-sorulan-sorular" },
  { label: "İletişim", href: "/iletisim" },
];

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname === "";
    return pathname?.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#E4E4E7] bg-white/98 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:h-[80px] lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center focus:outline-none"
          aria-label="ANL Otomotiv Ana Sayfa"
        >
          <img
            src="/images/anl/01-logo/anl-logo-header.webp"
            alt="ANL Otomotiv — Truck Spare Parts"
            className="hidden h-14 w-[215px] object-contain object-left sm:block lg:h-16 lg:w-[240px]"
          />
          <img
            src="/images/anl/01-logo/anl-logo-mobil.webp"
            alt="ANL Otomotiv — Truck Spare Parts"
            className="block h-12 w-[142px] object-contain object-left sm:hidden"
          />
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Ana menü" className="hidden items-center gap-7 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-2 text-[14.5px] font-semibold tracking-tight transition-colors ${
                  active ? "text-[#E50914]" : "text-[#101114] hover:text-[#E50914]"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute right-0 bottom-0 left-0 h-[2.5px] rounded-full bg-[#E50914]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Menüyü kapat" : "Menüyü aç"}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] text-[#101114] transition hover:bg-[#F5F5F5] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E4E4E7] bg-white px-4 py-4 shadow-lg lg:hidden">
          <nav aria-label="Mobil menü" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-[15px] font-semibold transition ${
                    active
                      ? "bg-[#E50914]/10 text-[#E50914]"
                      : "text-[#101114] hover:bg-[#F5F5F5]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/parca-talebi"
              onClick={() => setMobileOpen(false)}
              className="mt-2 rounded-xl bg-[#E50914] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-[#B80000]"
            >
              Parça Talebi Oluştur
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
