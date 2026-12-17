"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

const MAIN_LINKS = [
  { label: "Ana Sayfa", href: "/" },
  { label: "Markalar", href: "/markalar" },
  { label: "Yedek Parçalar", href: "/yedek-parcalar" },
  { label: "Parça Talebi", href: "/parca-talebi" },
  { label: "Hakkımızda", href: "/hakkimizda" },
  { label: "Sıkça Sorulan Sorular", href: "/sikca-sorulan-sorular" },
  { label: "İletişim", href: "/iletisim" },
];

const LEGAL_LINKS = [
  { label: "KVKK Aydınlatma Metni", href: "/kvkk" },
  { label: "Gizlilik Politikası", href: "/gizlilik-politikasi" },
  { label: "Çerez Politikası", href: "/cerez-politikasi" },
  { label: "Yasal Bilgilendirme", href: "/yasal-bilgilendirme" },
];

export function Footer() {
  const pathname = usePathname();
  const { openWhatsApp, db } = useSiteData();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="relative overflow-hidden bg-[#101114] text-white">
      {/* Desktop Footer Background Visual */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden bg-cover bg-right bg-no-repeat opacity-45 md:block"
        style={{ backgroundImage: "url('/images/anl/10-footer/footer-desktop.webp')" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[#101114] via-[#101114]/92 to-[#101114]/55 md:block"
      />

      {/* Mobile Road Banner CTA */}
      <div className="relative overflow-hidden border-b border-white/10 md:hidden">
        <img
          src="/images/anl/10-footer/footer-mobil-yol.webp"
          alt="Ağır vasıta yedek parça WhatsApp hattı"
          className="h-36 w-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-[#101114] via-[#101114]/45 to-transparent p-4">
          <button
            type="button"
            onClick={() => openWhatsApp()}
            className="inline-flex items-center gap-2.5 rounded-full bg-[#25D366] px-6 py-3 text-sm font-bold text-white shadow-lg transition active:scale-[0.98]"
          >
            <WhatsAppIcon className="h-5 w-5" />
            WhatsApp&apos;tan Yaz
          </button>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="relative z-10 mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center rounded-xl bg-white px-3.5 py-2 shadow-sm">
              <img
                src="/images/anl/01-logo/anl-otomotiv-logo-seffaf.png"
                alt="ANL Otomotiv — Truck Spare Parts"
                className="h-11 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-300">
              {db.general.brandName} ({db.general.subBrandText}) — Tır, kamyon ve çekici grupları
              için ağır vasıta yedek parça çözümleri.
            </p>
            {db.contact.address && (
              <p className="mt-2.5 text-xs text-zinc-400">{db.contact.address}</p>
            )}
          </div>

          {/* Site Navigation Links */}
          <div className="md:col-span-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Hızlı Bağlantılar
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-zinc-300">
              {MAIN_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1.5 transition hover:text-white"
                  >
                    <ChevronRight className="h-3.5 w-3.5 text-[#E50914]" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div className="md:col-span-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Yasal &amp; Politikalar
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-zinc-300">
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1.5 transition hover:text-white"
                  >
                    <ChevronRight className="h-3.5 w-3.5 text-[#E50914]" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Desktop WhatsApp CTA */}
          <div className="hidden md:col-span-2 md:flex md:flex-col md:items-end md:justify-center">
            <button
              type="button"
              onClick={() => openWhatsApp()}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#25D366] px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#1ebe5d]"
            >
              <WhatsAppIcon className="h-5 w-5 shrink-0" />
              WhatsApp&apos;tan Yaz
            </button>
            <p className="mt-2.5 text-right text-xs text-zinc-400">
              Doğrudan fiyat ve stok bilgisi alın.
            </p>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-9 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-5 pb-12 text-xs text-zinc-400 sm:flex-row sm:pb-6 sm:pr-44">
          <p>© ANL Otomotiv. Tüm hakları saklıdır.</p>
          <p>
            Web Tasarım ve Geliştirme:{" "}
            <span className="font-semibold text-white">Cibi Ajans</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
