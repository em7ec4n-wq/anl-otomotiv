"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Truck } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { Breadcrumb } from "./Breadcrumb";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { buildPartRequestWhatsAppMessage, buildProductWhatsAppMessage } from "@/lib/whatsapp";

export function BrandDetailClient({ slug }: { slug: string }) {
  const { db, openWhatsApp } = useSiteData();
  const [selectedModelId, setSelectedModelId] = useState<string>("");

  const brand = useMemo(
    () => db.brands.find((b) => b.slug === slug && b.status === "published"),
    [db.brands, slug]
  );

  const models = useMemo(() => {
    if (!brand) return [];
    return db.models.filter((m) => m.brandId === brand.id && m.status === "published");
  }, [db.models, brand]);

  const products = useMemo(() => {
    if (!brand) return [];
    return db.products.filter((p) => {
      if (p.status !== "published" || p.brandId !== brand.id) return false;
      if (selectedModelId && !p.modelIds.includes(selectedModelId)) return false;
      return true;
    });
  }, [db.products, brand, selectedModelId]);

  if (!brand) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-extrabold text-[#101114]">Marka Bulunamadı</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Aradığınız araç markası katalogda bulunamadı.
        </p>
        <Link
          href="/markalar"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-bold text-white"
        >
          Tüm Markalara Dön
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white pb-16">
      {/* Brand Header */}
      <div className="border-b border-[#E4E4E7] bg-[#F5F5F5]/75 py-8">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Markalar", href: "/markalar" }, { label: brand.name }]} />

          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-5">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white p-2 shadow-sm sm:h-28 sm:w-28">
                <img
                  src={brand.image}
                  alt={brand.name}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                  Ağır Vasıta Yedek Parça
                </span>
                <h1 className="font-display mt-0.5 text-3xl font-extrabold tracking-tight text-[#101114] sm:text-4xl">
                  {brand.name} Yedek Parçaları
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-600">
                  {brand.description}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() =>
                  openWhatsApp(
                    buildPartRequestWhatsAppMessage({
                      brandName: brand.name,
                      modelName: selectedModelId
                        ? models.find((m) => m.id === selectedModelId)?.name
                        : undefined,
                    })
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1ebe5d]"
              >
                <WhatsAppIcon className="h-4 w-4" />
                {brand.name} İçin Parça Sor
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Models Filter Bar */}
      <div className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="font-display flex items-center gap-2 text-xl font-bold text-[#101114]">
            <Truck className="h-5 w-5 text-[#E50914]" />
            {brand.name} Araç Modelleri
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedModelId("")}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                selectedModelId === ""
                  ? "bg-[#E50914] text-white"
                  : "border border-[#E4E4E7] bg-white text-[#101114] hover:border-[#E50914]"
              }`}
            >
              Tüm Modeller ({models.length})
            </button>
            {models.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedModelId(m.id)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  selectedModelId === m.id
                    ? "bg-[#E50914] text-white"
                    : "border border-[#E4E4E7] bg-white text-[#101114] hover:border-[#E50914]"
                }`}
              >
                {m.name}
              </button>
            ))}
          </div>
        </div>

        {/* Registered Products for this Brand */}
        <div>
          <h2 className="font-display text-2xl font-extrabold text-[#101114]">
            Kayıtlı {brand.name} Ürünleri
          </h2>

          {products.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => {
                const catName = db.categories.find((c) => c.id === product.categoryId)?.name ?? "";
                const modelNames = product.modelIds
                  .map((id) => db.models.find((m) => m.id === id)?.name)
                  .filter(Boolean)
                  .join(", ");
                const url =
                  typeof window !== "undefined"
                    ? `${window.location.origin}/urunler/${product.slug}/`
                    : `${db.seo.siteUrl}/urunler/${product.slug}/`;

                return (
                  <div
                    key={product.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-sm transition hover:border-[#E50914]"
                  >
                    <Link
                      href={`/urunler/${product.slug}`}
                      className="flex aspect-[4/3] items-center justify-center bg-[#F5F5F5] p-5"
                    >
                      <img
                        src={product.images[0] || "/images/anl/05-urun-ornekleri/fren-balatasi-takimi.webp"}
                        alt={product.name}
                        className="h-full w-full object-contain"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {catName && (
                            <span className="rounded-md bg-[#F5F5F5] px-2 py-0.5 text-[11px] font-semibold text-zinc-600">
                              {catName}
                            </span>
                          )}
                          {product.compatibilityVerified && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" />
                              Uyumlu Parça
                            </span>
                          )}
                        </div>
                        <Link href={`/urunler/${product.slug}`}>
                          <h3 className="mt-2 text-base font-bold text-[#101114] hover:text-[#E50914]">
                            {product.name}
                          </h3>
                        </Link>
                        {product.oemNumber && (
                          <p className="mt-1 text-xs font-medium text-zinc-500">
                            OEM: <span className="text-[#101114]">{product.oemNumber}</span>
                          </p>
                        )}
                        {modelNames && (
                          <p className="mt-1 text-xs text-zinc-600">
                            Modeller: {brand.name} {modelNames}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <Link
                          href={`/urunler/${product.slug}`}
                          className="inline-flex items-center justify-center rounded-xl border border-[#E4E4E7] px-3 py-2.5 text-xs font-bold text-[#101114] transition hover:border-[#E50914] hover:text-[#E50914]"
                        >
                          Ürünü İncele
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            openWhatsApp(
                              buildProductWhatsAppMessage({
                                productName: product.name,
                                oemNumber: product.oemNumber,
                                brandName: brand.name,
                                modelName: modelNames,
                                quantity: 1,
                                productUrl: url,
                              })
                            )
                          }
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#1ebe5d]"
                        >
                          <WhatsAppIcon className="h-3.5 w-3.5" />
                          Fiyat Al
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-[#E4E4E7] bg-[#F5F5F5]/60 p-8 text-center">
              <p className="text-base font-bold text-[#101114]">
                Bu marka ve model seçimi için katalogda henüz kayıtlı ürün bulunmuyor.
              </p>
              <p className="mt-1 text-sm text-zinc-600">
                Aradığınız {brand.name} yedek parçasını WhatsApp üzerinden doğrudan bize sorabilirsiniz.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    openWhatsApp(
                      buildPartRequestWhatsAppMessage({
                        brandName: brand.name,
                        modelName: selectedModelId
                          ? models.find((m) => m.id === selectedModelId)?.name
                          : undefined,
                      })
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  WhatsApp&apos;tan Sor
                </button>
                <Link
                  href="/parca-talebi"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-5 py-2.5 text-sm font-bold text-[#101114]"
                >
                  Parça Talebi Oluştur
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
