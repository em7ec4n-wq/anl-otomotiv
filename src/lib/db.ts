import { DEFAULT_DATABASE } from "./default-data";
import type { SiteDatabase } from "./types";

const DB_NAME = "anl_otomotiv_db";
const DB_VERSION = 1;
const STORE_NAME = "site_state";
const RECORD_KEY = "main";
const LS_BACKUP_KEY = "anl_otomotiv_db_v1";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB open failed"));
  });
}

function mergeWithDefaults(partial: Partial<SiteDatabase> | null | undefined): SiteDatabase {
  if (!partial) return DEFAULT_DATABASE;
  return {
    ...DEFAULT_DATABASE,
    ...partial,
    contact: { ...DEFAULT_DATABASE.contact, ...(partial.contact ?? {}) },
    whatsapp: { ...DEFAULT_DATABASE.whatsapp, ...(partial.whatsapp ?? {}) },
    seo: { ...DEFAULT_DATABASE.seo, ...(partial.seo ?? {}) },
    general: { ...DEFAULT_DATABASE.general, ...(partial.general ?? {}) },
    brands: Array.isArray(partial.brands) && partial.brands.length > 0 ? partial.brands : DEFAULT_DATABASE.brands,
    models: Array.isArray(partial.models) && partial.models.length > 0 ? partial.models : DEFAULT_DATABASE.models,
    categories:
      Array.isArray(partial.categories) && partial.categories.length > 0
        ? partial.categories
        : DEFAULT_DATABASE.categories,
    products: Array.isArray(partial.products) ? partial.products : DEFAULT_DATABASE.products,
    slides: Array.isArray(partial.slides) && partial.slides.length > 0 ? partial.slides : DEFAULT_DATABASE.slides,
    faqs: Array.isArray(partial.faqs) && partial.faqs.length > 0 ? partial.faqs : DEFAULT_DATABASE.faqs,
    media: Array.isArray(partial.media) && partial.media.length > 0 ? partial.media : DEFAULT_DATABASE.media,
  };
}

export async function loadSiteDatabase(): Promise<SiteDatabase> {
  if (typeof window === "undefined") {
    return DEFAULT_DATABASE;
  }

  try {
    const db = await openDatabase();
    const stored = await new Promise<SiteDatabase | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(RECORD_KEY);
      req.onsuccess = () => resolve(req.result as SiteDatabase | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (stored) {
      return mergeWithDefaults(stored);
    }
  } catch {
    // Fallback to localStorage below
  }

  try {
    const raw = window.localStorage.getItem(LS_BACKUP_KEY);
    if (raw) {
      return mergeWithDefaults(JSON.parse(raw) as Partial<SiteDatabase>);
    }
  } catch {
    // Ignore storage errors
  }

  return DEFAULT_DATABASE;
}

export async function saveSiteDatabase(data: SiteDatabase): Promise<SiteDatabase> {
  const next: SiteDatabase = {
    ...data,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window === "undefined") {
    return next;
  }

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.put(next, RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback to localStorage
  }

  try {
    // Save lightweight copy without huge data URLs if quota exceeded
    window.localStorage.setItem(LS_BACKUP_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors if media library has large base64 images (IndexedDB holds them)
  }

  return next;
}

export async function resetSiteDatabase(): Promise<SiteDatabase> {
  return saveSiteDatabase(DEFAULT_DATABASE);
}

export function slugifyTr(input: string): string {
  const map: Record<string, string> = {
    ç: "c",
    Ç: "c",
    ğ: "g",
    Ğ: "g",
    ı: "i",
    İ: "i",
    ö: "o",
    Ö: "o",
    ş: "s",
    Ş: "s",
    ü: "u",
    Ü: "u",
  };
  return input
    .trim()
    .split("")
    .map((ch) => map[ch] ?? ch)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
