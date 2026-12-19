import { get, put } from "@vercel/blob";
import fs from "node:fs/promises";
import path from "node:path";
import { DEFAULT_DATABASE } from "./default-data";
import { mergeWithDefaults } from "./merge-db";
import type { SiteDatabase } from "./types";

const BLOB_DB_PATH = "anl-site-db.json";
const LOCAL_DATA_FILE = path.join(process.cwd(), "data", "site-content.json");

function hasBlobCredentials(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function getServerSiteDatabase(): Promise<SiteDatabase> {
  if (hasBlobCredentials()) {
    try {
      const result = await get(BLOB_DB_PATH, {
        access: "public",
        useCache: false,
      });
      if (result && result.statusCode === 200 && result.stream) {
        const text = await new Response(result.stream).text();
        const parsed = JSON.parse(text) as Partial<SiteDatabase>;
        return mergeWithDefaults(parsed);
      }
      return DEFAULT_DATABASE;
    } catch (err) {
      // BlobNotFoundError is expected before the first save
      const name = err instanceof Error ? err.name : "";
      const message = err instanceof Error ? err.message : String(err);
      if (name === "BlobNotFoundError" || /not found/i.test(message)) {
        return DEFAULT_DATABASE;
      }
      console.error("[server-store] Blob read error:", err);
      return DEFAULT_DATABASE;
    }
  }

  try {
    const raw = await fs.readFile(LOCAL_DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<SiteDatabase>;
    return mergeWithDefaults(parsed);
  } catch {
    return DEFAULT_DATABASE;
  }
}

export async function saveServerSiteDatabase(incoming: Partial<SiteDatabase>): Promise<SiteDatabase> {
  const next: SiteDatabase = {
    ...mergeWithDefaults(incoming),
    updatedAt: new Date().toISOString(),
  };
  const payload = JSON.stringify(next);

  if (hasBlobCredentials()) {
    await put(BLOB_DB_PATH, payload, {
      access: "public",
      contentType: "application/json; charset=utf-8",
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 60,
    });
    return next;
  }

  await fs.mkdir(path.dirname(LOCAL_DATA_FILE), { recursive: true });
  await fs.writeFile(LOCAL_DATA_FILE, JSON.stringify(next, null, 2), "utf-8");
  return next;
}
