import type { Metadata } from "next";
import { DEFAULT_DATABASE } from "@/lib/default-data";
import { BrandDetailClient } from "@/components/BrandDetailClient";

export function generateStaticParams() {
  return DEFAULT_DATABASE.brands.map((brand) => ({ slug: brand.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brand = DEFAULT_DATABASE.brands.find((b) => b.slug === slug);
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
