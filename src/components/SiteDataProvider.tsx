"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Check, Copy, ExternalLink, MessageCircle, Settings, X } from "lucide-react";
import Link from "next/link";
import { DEFAULT_DATABASE } from "@/lib/default-data";
import { fetchSiteDatabase, resetSiteDatabase, saveSiteDatabase } from "@/lib/db";
import type { SiteDatabase } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface SiteDataContextValue {
  db: SiteDatabase;
  hydrated: boolean;
  refreshDb: () => Promise<void>;
  updateDb: (updater: (prev: SiteDatabase) => SiteDatabase) => Promise<void>;
  replaceDb: (next: SiteDatabase) => Promise<void>;
  resetDb: () => Promise<void>;
  openWhatsApp: (message?: string) => void;
}

const SiteDataContext = createContext<SiteDataContextValue>({
  db: DEFAULT_DATABASE,
  hydrated: false,
  refreshDb: async () => {},
  updateDb: async () => {},
  replaceDb: async () => {},
  resetDb: async () => {},
  openWhatsApp: () => {},
});

export function SiteDataProvider({
  children,
  initialData,
}: {
  children: React.ReactNode;
  initialData?: SiteDatabase;
}) {
  const [db, setDb] = useState<SiteDatabase>(initialData ?? DEFAULT_DATABASE);
  const dbRef = useRef<SiteDatabase>(initialData ?? DEFAULT_DATABASE);
  const [hydrated, setHydrated] = useState(Boolean(initialData));
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const commitLocal = useCallback((next: SiteDatabase) => {
    dbRef.current = next;
    setDb(next);
  }, []);

  const refreshDb = useCallback(async () => {
    try {
      const fresh = await fetchSiteDatabase();
      commitLocal(fresh);
      setHydrated(true);
    } catch {
      // Keep current data on transient network failure
      setHydrated(true);
    }
  }, [commitLocal]);

  useEffect(() => {
    // Always sync fresh from server when tab opens or returns from bfcache
    void refreshDb();
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) void refreshDb();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [refreshDb]);

  const replaceDb = useCallback(
    async (next: SiteDatabase) => {
      const saved = await saveSiteDatabase(next);
      commitLocal(saved);
    },
    [commitLocal]
  );

  const updateDb = useCallback(
    async (updater: (prev: SiteDatabase) => SiteDatabase) => {
      const next = updater(dbRef.current);
      const saved = await saveSiteDatabase(next);
      commitLocal(saved);
    },
    [commitLocal]
  );

  const resetDb = useCallback(async () => {
    const fresh = await resetSiteDatabase();
    commitLocal(fresh);
  }, [commitLocal]);

  const openWhatsApp = useCallback(
    (customMessage?: string) => {
      const msg = (customMessage && customMessage.trim()) || db.whatsapp.defaultGreeting;
      const url = buildWhatsAppUrl(db.whatsapp.number, msg);
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
      } else {
        setCopied(false);
        setPendingMessage(msg);
      }
    },
    [db.whatsapp.defaultGreeting, db.whatsapp.number]
  );

  const handleCopy = async () => {
    if (!pendingMessage) return;
    try {
      await navigator.clipboard.writeText(pendingMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  return (
    <SiteDataContext.Provider
      value={{ db, hydrated, refreshDb, updateDb, replaceDb, resetDb, openWhatsApp }}
    >
      {children}

      {pendingMessage !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-preview-title"
          onClick={() => setPendingMessage(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#101114] px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div>
                  <h3 id="wa-preview-title" className="font-display text-lg font-bold tracking-wide">
                    WhatsApp Talep Mesajınız Hazır
                  </h3>
                  <p className="text-xs text-zinc-300">ANL Otomotiv — Doğrudan Parça Sorgulama</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingMessage(null)}
                className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Kapat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
                <strong className="font-semibold">Bilgilendirme:</strong> ANL Otomotiv resmî WhatsApp
                hattı müşteri onayı sonrası aktif edilecektir. Gerçek telefon numarası tanımlandığında
                bu buton doğrudan WhatsApp görüşmesini başlatır.
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Otomatik Oluşturulan Mesaj
                </label>
                <pre className="max-h-60 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#E4E4E7] bg-[#F5F5F5] p-3.5 font-sans text-sm leading-relaxed text-[#101114]">
                  {pendingMessage}
                </pre>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1ebe5d]"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Mesaj Kopyalandı" : "Mesajı Kopyala"}
                </button>

                <div className="flex items-center gap-2">
                  <Link
                    href="/iletisim"
                    onClick={() => setPendingMessage(null)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] px-3.5 py-2.5 text-xs font-semibold text-[#101114] transition hover:bg-[#F5F5F5]"
                  >
                    İletişim
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/admin"
                    onClick={() => setPendingMessage(null)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] px-3.5 py-2.5 text-xs font-semibold text-zinc-600 transition hover:bg-[#F5F5F5]"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    Numara Tanımla
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  return useContext(SiteDataContext);
}
