import { DEFAULT_DATABASE } from "./default-data";
import { mergeWithDefaults, slugifyTr } from "./merge-db";
import type { SiteDatabase } from "./types";

export { slugifyTr, mergeWithDefaults };

export class AuthExpiredError extends Error {
  constructor(message = "Oturumunuz sona erdi. Lütfen tekrar giriş yapın.") {
    super(message);
    this.name = "AuthExpiredError";
  }
}

export async function fetchSiteDatabase(): Promise<SiteDatabase> {
  const res = await fetch("/api/site-data/", {
    method: "GET",
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error("Site verileri sunucudan alınamadı.");
  }
  const parsed = (await res.json()) as Partial<SiteDatabase>;
  return mergeWithDefaults(parsed);
}

export async function saveSiteDatabase(data: SiteDatabase): Promise<SiteDatabase> {
  const res = await fetch("/api/site-data/", {
    method: "PUT",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (res.status === 401) {
    throw new AuthExpiredError();
  }

  let payload: { ok?: boolean; data?: SiteDatabase; error?: string } = {};
  try {
    payload = (await res.json()) as typeof payload;
  } catch {
    // Ignore parse error
  }

  if (!res.ok || !payload.data) {
    throw new Error(payload.error || "Değişiklikler canlıya kaydedilemedi. Lütfen tekrar deneyin.");
  }

  return mergeWithDefaults(payload.data);
}

export async function resetSiteDatabase(): Promise<SiteDatabase> {
  return saveSiteDatabase(DEFAULT_DATABASE);
}

export async function uploadImageToServer(file: File): Promise<{ url: string; name: string }> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/api/upload/", {
    method: "POST",
    body: formData,
  });

  if (res.status === 401) {
    throw new AuthExpiredError();
  }

  let payload: { ok?: boolean; url?: string; name?: string; error?: string } = {};
  try {
    payload = (await res.json()) as typeof payload;
  } catch {
    // Ignore parse error
  }

  if (!res.ok || !payload.url) {
    throw new Error(payload.error || "Görsel yüklenemedi.");
  }

  return { url: payload.url, name: payload.name || file.name };
}
