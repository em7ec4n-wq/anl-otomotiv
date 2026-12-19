import type { MetadataRoute } from "next";
import { getServerSiteDatabase } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const db = await getServerSiteDatabase();
  const base = (db.seo.siteUrl || "https://anlotomotivyedekparca.com").replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
