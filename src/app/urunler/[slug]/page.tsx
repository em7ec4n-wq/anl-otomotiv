import type { Metadata } from "next";
import { DEFAULT_DATABASE } from "@/lib/default-data";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export function generateStaticParams() {
  return DEFAULT_DATABASE.products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = DEFAULT_DATABASE.products.find((p) => p.slug === slug);
  if (!product) {
    return { title: "Ürün Bulunamadı" };
  }
  const brand = DEFAULT_DATABASE.brands.find((b) => b.id === product.brandId)?.name ?? "";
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
