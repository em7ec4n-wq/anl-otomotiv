import type { MetadataRoute } from "next";
import { getServerSiteDatabase } from "@/lib/server-store";
import { getAllExcelSlugs } from "@/lib/excel-catalog";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = await getServerSiteDatabase();
  const base = (db.seo.siteUrl || "https://anlotomotivyedekparca.com").replace(/\/$/, "");
  const now = new Date();

  const staticRoutes = [
    "",
    "/markalar",
    "/yedek-parcalar",
    "/parca-talebi",
    "/hakkimizda",
    "/sikca-sorulan-sorular",
    "/iletisim",
    "/kvkk",
    "/gizlilik-politikasi",
    "/cerez-politikasi",
    "/yasal-bilgilendirme",
  ].map((path) => ({
    url: `${base}${path}/`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const brandRoutes = db.brands
    .filter((b) => b.status === "published")
    .map((b) => ({
      url: `${base}/markalar/${b.slug}/`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    }));

  const cmsSlugs = new Set<string>();
  const productRoutes = db.products
    .filter((p) => p.status === "published")
    .map((p) => {
      cmsSlugs.add(p.slug);
      return {
        url: `${base}/urunler/${p.slug}/`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      };
    });

  const excelRoutes = getAllExcelSlugs()
    .filter((slug) => !cmsSlugs.has(slug))
    .map((slug) => ({
      url: `${base}/urunler/${slug}/`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));

  return [...staticRoutes, ...brandRoutes, ...productRoutes, ...excelRoutes];
}
