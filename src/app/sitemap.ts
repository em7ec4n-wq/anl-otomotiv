import type { MetadataRoute } from "next";
import { DEFAULT_DATABASE } from "@/lib/default-data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = DEFAULT_DATABASE.seo.siteUrl.replace(/\/$/, "");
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

  const brandRoutes = DEFAULT_DATABASE.brands.map((b) => ({
    url: `${base}/markalar/${b.slug}/`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const productRoutes = DEFAULT_DATABASE.products.map((p) => ({
    url: `${base}/urunler/${p.slug}/`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...brandRoutes, ...productRoutes];
}
