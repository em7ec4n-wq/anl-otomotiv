"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2, Search, Truck } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { Breadcrumb } from "./Breadcrumb";
import { Pagination } from "./Pagination";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { buildPartRequestWhatsAppMessage, buildProductWhatsAppMessage } from "@/lib/whatsapp";
import type { CatalogProduct, CatalogQueryResponse } from "@/lib/catalog-types";

const PAGE_SIZE = 24;

export function BrandDetailClient({ slug }: { slug: string }) {
  const { db, openWhatsApp } = useSiteData();
  const listTopRef = useRef<HTMLDivElement>(null);

  const [selectedModel, setSelectedModel] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAllModels, setShowAllModels] = useState(false);
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<CatalogProduct[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const brand = useMemo(
    () => db.brands.find((b) => b.slug === slug && b.status === "published"),
    [db.brands, slug]
  );

  useEffect(() => {
    if (!brand) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const sp = new URLSearchParams();
        sp.set("brand", brand.id);
        if (selectedModel) sp.set("model", selectedModel);
        if (searchQuery.trim()) sp.set("q", searchQuery.trim());
        sp.set("page", String(page));
        sp.set("limit", String(PAGE_SIZE));

        const res = await fetch(`/api/katalog/?${sp.toString()}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed");
        const data = (await res.json()) as CatalogQueryResponse;
        setItems(data.items);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setModels(data.models);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setItems([]);
          setTotal(0);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [brand, selectedModel, searchQuery, page]);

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

  const visibleModels = showAllModels ? models : models.slice(0, 14);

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
                      modelName: selectedModel || undefined,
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
              onClick={() => {
                setSelectedModel("");
                setPage(1);
              }}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                selectedModel === ""
                  ? "bg-[#E50914] text-white"
                  : "border border-[#E4E4E7] bg-white text-[#101114] hover:border-[#E50914]"
              }`}
            >
              Tüm Modeller ({models.length})
            </button>
            {visibleModels.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setSelectedModel(m);
                  setPage(1);
                }}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  selectedModel === m
                    ? "bg-[#E50914] text-white"
                    : "border border-[#E4E4E7] bg-white text-[#101114] hover:border-[#E50914]"
                }`}
              >
                {m}
              </button>
            ))}
            {models.length > 14 && (
              <button
                type="button"
                onClick={() => setShowAllModels((v) => !v)}
                className="rounded-xl border border-dashed border-[#E50914]/50 bg-[#E50914]/5 px-3.5 py-2 text-xs font-bold text-[#E50914] hover:bg-[#E50914]/10"
              >
                {showAllModels ? "Daha Az Göster" : `+${models.length - 14} Model Daha`}
              </button>
            )}
          </div>
        </div>

        {/* Registered Products for this Brand */}
        <div ref={listTopRef} className="scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#101114]">
                Kayıtlı {brand.name} Ürünleri
              </h2>
              <p className="mt-0.5 text-xs font-medium text-zinc-500">
                Toplam <strong className="text-[#101114]">{total.toLocaleString("tr-TR")}</strong>{" "}
                kayıt
                {totalPages > 1 ? ` (Sayfa ${page} / ${totalPages})` : ""}
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={`${brand.name} içinde kod, OEM veya parça ara...`}
                className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white pr-3 pl-9 text-xs font-medium text-[#101114] focus:border-[#E50914] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          {loading && items.length === 0 ? (
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-2xl border border-[#E4E4E7] bg-[#F5F5F5]"
                />
              ))}
            </div>
          ) : items.length > 0 ? (
            <>
              <div className="relative mt-5">
                {loading && (
                  <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-zinc-500">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E50914]" />
                    Güncelleniyor...
                  </div>
                )}
                <div
                  className={`grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${
                    loading ? "opacity-65" : "opacity-100"
                  }`}
                >
                  {items.map((product) => {
                    const modelSummary = product.models.slice(0, 2).join(", ");
                    const extraModelCount = Math.max(product.models.length - 2, 0);
                    const primaryOems = product.oemNumbers.slice(0, 2).join(", ");
                    const extraOemCount = Math.max(product.oemNumbers.length - 2, 0);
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
                          className="relative flex aspect-[4/3] items-center justify-center bg-[#F5F5F5] p-5"
                        >
                          <img
                            src={
                              product.images[0] ||
                              "/images/anl/05-urun-ornekleri/fren-balatasi-takimi.webp"
                            }
                            alt={product.name}
                            loading="lazy"
                            className="h-full w-full object-contain"
                          />
                          {product.productCode && (
                            <span className="absolute top-2.5 left-2.5 rounded bg-[#101114]/85 px-2 py-0.5 text-[10px] font-bold text-white">
                              {product.productCode}
                            </span>
                          )}
                          {product.isRepresentativeImage && (
                            <span className="absolute right-2.5 bottom-2.5 rounded bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white">
                              Temsilî Görsel
                            </span>
                          )}
                        </Link>
                        <div className="flex flex-1 flex-col justify-between p-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {product.categoryName && (
                                <span className="rounded-md bg-[#F5F5F5] px-2 py-0.5 text-[11px] font-semibold text-zinc-600">
                                  {product.categoryName}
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
                              <h3 className="mt-2 line-clamp-2 text-[15px] leading-snug font-bold text-[#101114] hover:text-[#E50914]">
                                {product.name}
                              </h3>
                            </Link>
                            {primaryOems && (
                              <p className="mt-1.5 text-xs font-medium text-zinc-500">
                                OEM: <span className="text-[#101114]">{primaryOems}</span>
                                {extraOemCount > 0 && (
                                  <span className="ml-1 text-[11px] text-zinc-400">
                                    +{extraOemCount}
                                  </span>
                                )}
                              </p>
                            )}
                            {modelSummary && (
                              <p className="mt-1 line-clamp-1 text-xs text-zinc-600">
                                Modeller: {modelSummary}
                                {extraModelCount > 0 ? ` +${extraModelCount}` : ""}
                              </p>
                            )}
                            {db.general.showPricesWhenAvailable && product.price.trim() && (
                              <p className="mt-2 font-display text-xl font-extrabold text-[#E50914]">
                                {product.price}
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
                                    productCode: product.productCode,
                                    oemNumber: product.oemNumber,
                                    brandName: product.brandName || brand.name,
                                    modelName: product.models.join(", "),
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
              </div>

              <Pagination
                page={page}
                totalPages={totalPages}
                disabled={loading}
                onPageChange={(next) => {
                  setPage(next);
                  listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              />
            </>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-[#E4E4E7] bg-[#F5F5F5]/60 p-8 text-center">
              <p className="text-base font-bold text-[#101114]">
                Bu marka ve arama kriterleri için kayıtlı ürün bulunamadı.
              </p>
              <p className="mt-1 text-sm text-zinc-600">
                Aradığınız {brand.name} yedek parçasını WhatsApp üzerinden doğrudan bize
                sorabilirsiniz.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    openWhatsApp(
                      buildPartRequestWhatsAppMessage({
                        brandName: brand.name,
                        modelName: selectedModel || undefined,
                        partName: searchQuery.trim() || undefined,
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
                  Parça Talep Formu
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
