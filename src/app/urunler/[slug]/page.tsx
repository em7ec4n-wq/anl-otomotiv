import type { Metadata } from "next";
import { getServerSiteDatabase } from "@/lib/server-store";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = await getServerSiteDatabase();
  const product = db.products.find((p) => p.slug === slug);
  if (!product) {
    return { title: "Ürün Bulunamadı" };
  }
  const brand = db.brands.find((b) => b.id === product.brandId)?.name ?? "";
  return {
    title: `${product.name}${brand ? ` — ${brand}` : ""}`,
    description: product.description,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProductDetailClient slug={slug} />;
}
