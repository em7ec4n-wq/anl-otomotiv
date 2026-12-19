import type { Metadata } from "next";
import { getServerSiteDatabase } from "@/lib/server-store";
import { BrandDetailClient } from "@/components/BrandDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = await getServerSiteDatabase();
  const brand = db.brands.find((b) => b.slug === slug);
  if (!brand) {
    return { title: "Marka Bulunamadı" };
  }
  return {
    title: `${brand.name} Ağır Vasıta Yedek Parçaları`,
    description: brand.description,
  };
}

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <BrandDetailClient slug={slug} />;
}
