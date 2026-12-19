import type { Metadata } from "next";
import { getServerSiteDatabase } from "@/lib/server-store";
import { findCatalogProductBySlug, getRelatedCatalogProducts } from "@/lib/excel-catalog";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = await getServerSiteDatabase();
  const product = findCatalogProductBySlug(slug, db);
  if (!product) {
    return { title: "Ürün Bulunamadı" };
  }
  const titleParts = [product.name];
  if (product.productCode) titleParts.push(product.productCode);
  if (product.brandName) titleParts.push(product.brandName);
  return {
    title: titleParts.join(" — "),
    description: product.description.slice(0, 160),
    openGraph: {
      title: titleParts.join(" — "),
      description: product.description.slice(0, 160),
      images: product.images[0] ? [product.images[0]] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await getServerSiteDatabase();
  const product = findCatalogProductBySlug(slug, db);
  const related = product ? getRelatedCatalogProducts(product, db, 4) : [];

  return (
    <ProductDetailClient
      slug={slug}
      initialProduct={product}
      initialRelated={related}
    />
  );
}
