"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Info, Minus, Plus } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { Breadcrumb } from "./Breadcrumb";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { buildProductWhatsAppMessage } from "@/lib/whatsapp";

export function ProductDetailClient({ slug }: { slug: string }) {
  const { db, openWhatsApp } = useSiteData();
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const product = useMemo(
    () => db.products.find((p) => p.slug === slug && p.status === "published"),
    [db.products, slug]
  );

  const brand = useMemo(
    () => (product ? db.brands.find((b) => b.id === product.brandId) : undefined),
    [db.brands, product]
  );

  const category = useMemo(
    () => (product ? db.categories.find((c) => c.id === product.categoryId) : undefined),
    [db.categories, product]
  );

  const modelNames = useMemo(() => {
    if (!product) return [];
    return product.modelIds
      .map((id) => db.models.find((m) => m.id === id)?.name)
      .filter((n): n is string => Boolean(n));
  }, [db.models, product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return db.products
      .filter((p) => p.status === "published" && p.id !== product.id)
      .slice(0, 3);
  }, [db.products, product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-extrabold text-[#101114]">Ürün Bulunamadı</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Aradığınız ürün katalogda bulunamadı veya yayından kaldırılmış olabilir.
        </p>
        <Link
          href="/yedek-parcalar"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-bold text-white"
        >
          Kataloğa Dön
        </Link>
      </div>
    );
  }

  const images =
    product.images.length > 0
      ? product.images
      : ["/images/anl/05-urun-ornekleri/fren-balatasi-takimi.webp"];

  const activeImg = images[selectedImageIdx] ?? images[0];

  const handleWhatsApp = () => {
    const productUrl =
      typeof window !== "undefined"
        ? window.location.href
        : `${db.seo.siteUrl}/urunler/${product.slug}/`;

    openWhatsApp(
      buildProductWhatsAppMessage({
        productName: product.name,
        oemNumber: product.oemNumber,
        brandName: brand?.name,
        modelName: modelNames.join(", "),
        quantity,
        productUrl,
      })
    );
  };

  return (
    <div className="bg-white pb-16">
      <div className="border-b border-[#E4E4E7] bg-[#F5F5F5]/65 py-4">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: "Yedek Parçalar", href: "/yedek-parcalar" },
              ...(category
                ? [{ label: category.name, href: `/yedek-parcalar?kategori=${category.slug}` }]
                : []),
              { label: product.name },
            ]}
          />
        </div>
      </div>

      {/* Product Top Section */}
      <div className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Gallery */}
          <div className="lg:col-span-6">
            <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#F5F5F5] p-6">
              <img
                src={activeImg}
                alt={product.name}
                className="h-full w-full object-contain"
              />
              {product.isRepresentativeImage && (
                <span className="absolute right-3 bottom-3 rounded-lg bg-black/70 px-2.5 py-1 text-xs font-medium text-white">
                  Temsilî Kategori Görseli
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-5 gap-2.5">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`flex aspect-square items-center justify-center overflow-hidden rounded-xl border bg-[#F5F5F5] p-1.5 transition ${
                      idx === selectedImageIdx
                        ? "border-[#E50914] ring-1 ring-[#E50914]"
                        : "border-[#E4E4E7] hover:border-zinc-400"
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${idx + 1}`} className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info & WhatsApp Action */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {category && (
                  <span className="rounded-lg bg-[#F5F5F5] px-2.5 py-1 text-xs font-bold text-zinc-700">
                    {category.name}
                  </span>
                )}
                {product.compatibilityVerified && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Uyumlu Parça
                  </span>
                )}
              </div>

              <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#101114] sm:text-4xl">
                {product.name}
              </h1>

              {db.general.showPricesWhenAvailable && product.price.trim() && (
                <p className="mt-3 font-display text-3xl font-extrabold text-[#E50914]">
                  {product.price}
                </p>
              )}

              {/* Technical Specs Table */}
              <div className="mt-5 overflow-hidden rounded-xl border border-[#E4E4E7]">
                <dl className="divide-y divide-[#E4E4E7] text-sm">
                  {product.productCode && (
                    <div className="grid grid-cols-3 bg-white px-4 py-2.5">
                      <dt className="font-semibold text-zinc-500">Ürün Kodu</dt>
                      <dd className="col-span-2 font-bold text-[#101114]">{product.productCode}</dd>
                    </div>
                  )}
                  {product.oemNumber && (
                    <div className="grid grid-cols-3 bg-[#F5F5F5]/50 px-4 py-2.5">
                      <dt className="font-semibold text-zinc-500">OEM Numarası</dt>
                      <dd className="col-span-2 font-bold text-[#101114]">{product.oemNumber}</dd>
                    </div>
                  )}
                  {brand && (
                    <div className="grid grid-cols-3 bg-white px-4 py-2.5">
                      <dt className="font-semibold text-zinc-500">Araç Markası</dt>
                      <dd className="col-span-2 font-bold text-[#101114]">
                        <Link href={`/markalar/${brand.slug}`} className="hover:text-[#E50914]">
                          {brand.name}
                        </Link>
                      </dd>
                    </div>
                  )}
                  {modelNames.length > 0 && (
                    <div className="grid grid-cols-3 bg-[#F5F5F5]/50 px-4 py-2.5">
                      <dt className="font-semibold text-zinc-500">İlgili Modeller</dt>
                      <dd className="col-span-2 font-medium text-[#101114]">
                        {modelNames.join(", ")}
                      </dd>
                    </div>
                  )}
                  {product.condition && (
                    <div className="grid grid-cols-3 bg-white px-4 py-2.5">
                      <dt className="font-semibold text-zinc-500">Ürün Durumu</dt>
                      <dd className="col-span-2 font-medium text-[#101114]">{product.condition}</dd>
                    </div>
                  )}
                  {db.general.showStockWhenAvailable && product.stockStatus.trim() && (
                    <div className="grid grid-cols-3 bg-[#F5F5F5]/50 px-4 py-2.5">
                      <dt className="font-semibold text-zinc-500">Stok Bilgisi</dt>
                      <dd className="col-span-2 font-semibold text-[#101114]">{product.stockStatus}</dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Description */}
              <div className="mt-5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Teknik Açıklama
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-700">
                  {product.description}
                </p>
              </div>

              {product.technicalNotes && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#E4E4E7] bg-[#F5F5F5]/80 p-3.5 text-xs leading-relaxed text-zinc-600">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#E50914]" />
                  <span>{product.technicalNotes}</span>
                </div>
              )}
            </div>

            {/* Quantity + WhatsApp CTA (NO Cart / NO Checkout) */}
            <div className="mt-6 rounded-2xl border border-[#E4E4E7] bg-[#F5F5F5]/60 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div>
                  <span className="mb-1 block text-xs font-bold text-zinc-600">Adet</span>
                  <div className="inline-flex items-center overflow-hidden rounded-xl border border-[#E4E4E7] bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Adeti azalt"
                      className="flex h-11 w-10 items-center justify-center text-[#101114] hover:bg-[#F5F5F5]"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={999}
                      value={quantity}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        setQuantity(Number.isNaN(val) || val < 1 ? 1 : val);
                      }}
                      aria-label="Adet"
                      className="h-11 w-14 border-x border-[#E4E4E7] text-center text-sm font-bold text-[#101114] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(999, q + 1))}
                      aria-label="Adeti artır"
                      className="flex h-11 w-10 items-center justify-center text-[#101114] hover:bg-[#F5F5F5]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 sm:pt-5">
                  <button
                    type="button"
                    onClick={handleWhatsApp}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 text-sm font-bold text-white shadow-md transition hover:bg-[#1ebe5d]"
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                    WhatsApp&apos;tan Fiyat ve Stok Sor
                  </button>
                </div>
              </div>

              {product.sahibindenUrl && (
                <a
                  href={product.sahibindenUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-xs font-bold text-[#101114] transition hover:border-[#E50914] hover:text-[#E50914]"
                >
                  Sahibinden İlanını Görüntüle
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-14 border-t border-[#E4E4E7] pt-10">
            <h2 className="font-display text-2xl font-extrabold text-[#101114]">
              İlgili <span className="text-[#E50914]">Ürünler</span>
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((rel) => {
                const relBrand = db.brands.find((b) => b.id === rel.brandId)?.name ?? "";
                const relCat = db.categories.find((c) => c.id === rel.categoryId)?.name ?? "";
                return (
                  <Link
                    key={rel.id}
                    href={`/urunler/${rel.slug}`}
                    className="group flex items-center gap-4 rounded-2xl border border-[#E4E4E7] bg-white p-4 transition hover:border-[#E50914] hover:shadow-sm"
                  >
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#F5F5F5] p-2">
                      <img
                        src={
                          rel.images[0] ||
                          "/images/anl/05-urun-ornekleri/fren-balatasi-takimi.webp"
                        }
                        alt={rel.name}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold text-zinc-500">{relCat}</span>
                      <h3 className="truncate text-sm font-bold text-[#101114] group-hover:text-[#E50914]">
                        {rel.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-zinc-500">{relBrand}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
