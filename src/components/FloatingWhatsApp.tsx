"use client";

import { usePathname } from "next/navigation";
import { useSiteData } from "./SiteDataProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function FloatingWhatsApp() {
  const pathname = usePathname();
  const { openWhatsApp, db } = useSiteData();

  if (pathname?.startsWith("/admin") || !db.whatsapp.enabled) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => openWhatsApp()}
      aria-label="WhatsApp'tan Yaz"
      className="fixed right-4 bottom-4 z-40 inline-flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_6px_20px_rgba(37,211,102,0.38)] transition-colors hover:bg-[#1ebe5d] focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2 sm:right-6 sm:bottom-6 sm:h-auto sm:w-auto sm:gap-2.5 sm:px-5 sm:py-3"
    >
      <WhatsAppIcon className="h-6 w-6 shrink-0 sm:h-5 sm:w-5" />
      <span className="hidden text-sm font-bold tracking-tight sm:inline">
        WhatsApp&apos;tan Yaz
      </span>
    </button>
  );
}
