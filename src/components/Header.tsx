"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

const NAV_ITEMS = [
  { label: "Ana Sayfa", href: "/" },
  { label: "Markalar", href: "/markalar" },
  { label: "Yedek Parçalar", href: "/yedek-parcalar" },
  { label: "Hakkımızda", href: "/hakkimizda" },
  { label: "SSS", href: "/sikca-sorulan-sorular" },
  { label: "İletişim", href: "/iletisim" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { openWhatsApp } = useSiteData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchText, setSearchText] = useState("");

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname === "";
    return pathname?.startsWith(href);
  };

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchText.trim();
    if (!q) {
      router.push("/yedek-parcalar/");
      return;
    }
    router.push(`/yedek-parcalar/?ara=${encodeURIComponent(q)}`);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-[0_2px_12px_rgba(16,17,20,0.06)]">
      {/* Top Simple Red Info Strip */}
      <div className="bg-[#E50914] text-white">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-4 py-1.5 text-[11px] font-semibold sm:px-6 sm:text-xs lg:px-8">
          <span className="truncate">
            ANL Otomotiv — Tır, Kamyon ve Çekici Yedek Parçaları
          </span>
          <button
            type="button"
            onClick={() => openWhatsApp()}
            className="ml-3 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-black/20 px-2.5 py-0.5 text-[11px] font-bold text-white transition hover:bg-black/35"
          >
            <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
            <span>WhatsApp&apos;tan Sor</span>
          </button>
        </div>
      </div>

      {/* Main White Header */}
      <div className="border-b border-[#E4E4E7]">
        <div className="mx-auto flex h-[66px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:h-[78px] lg:px-8">
          <Link
            href="/"
            className="flex shrink-0 items-center focus:outline-none"
            aria-label="ANL Otomotiv Ana Sayfa"
          >
            <img
              src="/images/anl/01-logo/anl-logo-header.webp"
              alt="ANL Otomotiv — Truck Spare Parts"
              className="hidden h-14 w-[205px] object-contain object-left sm:block lg:h-15 lg:w-[225px]"
            />
            <img
              src="/images/anl/01-logo/anl-logo-mobil.webp"
              alt="ANL Otomotiv — Truck Spare Parts"
              className="block h-11 w-[138px] object-contain object-left sm:hidden"
            />
          </Link>

          {/* Desktop Nav */}
          <nav aria-label="Ana menü" className="hidden items-center gap-6 xl:flex">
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

          {/* Simple Desktop Search Bar (Easy to understand!) */}
          <form
            onSubmit={handleQuickSearch}
            className="hidden flex-1 max-w-[270px] items-center lg:flex"
          >
            <div className="relative w-full">
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Parça veya OEM kodu ara..."
                aria-label="Parça veya OEM kodu ara"
                className="h-10 w-full rounded-full border border-[#E4E4E7] bg-[#F5F5F5] pr-10 pl-4 text-xs font-medium text-[#101114] placeholder:text-zinc-500 transition focus:border-[#E50914] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Ara"
                className="absolute top-1/2 right-1.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-[#E50914] text-white transition hover:bg-[#B80000]"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] text-[#101114] transition hover:bg-[#F5F5F5] xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-[#E4E4E7] bg-white px-4 py-4 shadow-lg xl:hidden">
          <form onSubmit={handleQuickSearch} className="mb-3">
            <div className="relative">
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Parça adı veya OEM kodu ara..."
                className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-[#F5F5F5] pr-10 pl-3.5 text-sm text-[#101114] focus:border-[#E50914] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Ara"
                className="absolute top-1/2 right-1.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg bg-[#E50914] text-white"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>
          </form>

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
