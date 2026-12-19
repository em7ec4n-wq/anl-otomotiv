import { DEFAULT_DATABASE } from "./default-data";
import type { SiteDatabase } from "./types";

export function mergeWithDefaults(partial: Partial<SiteDatabase> | null | undefined): SiteDatabase {
  if (!partial || typeof partial !== "object") return DEFAULT_DATABASE;
  return {
    ...DEFAULT_DATABASE,
    ...partial,
    contact: { ...DEFAULT_DATABASE.contact, ...(partial.contact ?? {}) },
    whatsapp: { ...DEFAULT_DATABASE.whatsapp, ...(partial.whatsapp ?? {}) },
    seo: { ...DEFAULT_DATABASE.seo, ...(partial.seo ?? {}) },
    general: { ...DEFAULT_DATABASE.general, ...(partial.general ?? {}) },
    brands:
      Array.isArray(partial.brands) && partial.brands.length > 0
        ? partial.brands
        : DEFAULT_DATABASE.brands,
    models: Array.isArray(partial.models) ? partial.models : DEFAULT_DATABASE.models,
    categories:
      Array.isArray(partial.categories) && partial.categories.length > 0
        ? partial.categories
        : DEFAULT_DATABASE.categories,
    products: Array.isArray(partial.products) ? partial.products : DEFAULT_DATABASE.products,
    slides:
      Array.isArray(partial.slides) && partial.slides.length > 0
        ? partial.slides
        : DEFAULT_DATABASE.slides,
    faqs: Array.isArray(partial.faqs) ? partial.faqs : DEFAULT_DATABASE.faqs,
    media: Array.isArray(partial.media) ? partial.media : DEFAULT_DATABASE.media,
  };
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
