"use client";

import { usePathname } from "next/navigation";
import { Clock } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function ComingSoonGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { db, openWhatsApp } = useSiteData();

  const isAdminRoute = pathname?.startsWith("/admin");
  const isMaintenance = db.general.maintenanceMode ?? false;

  if (isAdminRoute || !isMaintenance) {
    return <>{children}</>;
  }

  const hasWhatsApp = Boolean(db.whatsapp.number && db.whatsapp.number.replace(/\D/g, "").length >= 10);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0D0E12] px-6 py-12 text-white">
      {/* Background image with heavy dark overlay */}
      <img
        src="/images/anl/02-slider/01-filo-desktop.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0D0E12]/90 via-[#0D0E12]/80 to-[#0D0E12]/95"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#E50914]/20 blur-[120px]"
      />

      <main className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
        {/* Original ANL Otomotiv Logo */}
        <div className="mb-8 rounded-2xl bg-white px-6 py-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.45)] sm:mb-10 sm:px-8 sm:py-4">
          <img
            src="/images/anl/01-logo/anl-logo-header.webp"
            alt={`${db.general.brandName || "ANL Otomotiv"} — ${db.general.subBrandText || "Truck Spare Parts"}`}
            className="h-14 w-auto object-contain sm:h-20"
          />
        </div>

        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#E50914]/40 bg-[#E50914]/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-red-200 sm:text-sm">
          <Clock className="h-4 w-4 text-[#E50914]" />
          Hazırlık Aşamasında
        </div>

        {/* Big Main Message */}
        <h1 className="font-display text-5xl leading-[1.02] font-extrabold tracking-tight text-white uppercase sm:text-7xl md:text-8xl">
          Bu Site Yakında
          <span className="mt-2 block bg-gradient-to-r from-[#E50914] via-red-500 to-[#E50914] bg-clip-text text-transparent">
            Kullanıma Açılacaktır
          </span>
        </h1>

        <div className="mx-auto mt-7 h-1 w-24 rounded-full bg-gradient-to-r from-transparent via-[#E50914] to-transparent" />

        <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
          {db.general.brandName || "ANL Otomotiv"} ağır vasıta yedek parça kataloğumuz şu anda
          hazırlanmaktadır. Kısa süre içinde yeniden hizmetinizde olacağız.
        </p>

        {hasWhatsApp && (
          <button
            type="button"
            onClick={() => openWhatsApp()}
            className="mt-9 inline-flex items-center gap-2.5 rounded-2xl bg-[#25D366] px-7 py-3.5 text-sm font-bold text-white shadow-[0_12px_30px_rgba(37,211,102,0.3)] transition hover:bg-[#1ebe5d] sm:text-base"
          >
            <WhatsAppIcon className="h-5 w-5" />
            WhatsApp&apos;tan Bize Ulaşın
          </button>
        )}
      </main>

      <footer className="relative z-10 mt-12 text-center text-xs text-zinc-500">
        © {db.general.brandName || "ANL Otomotiv"}. Tüm hakları saklıdır.
      </footer>
    </div>
  );
}
