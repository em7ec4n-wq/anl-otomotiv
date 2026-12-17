import type { MetadataRoute } from "next";
import { DEFAULT_DATABASE } from "@/lib/default-data";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const base = DEFAULT_DATABASE.seo.siteUrl.replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
