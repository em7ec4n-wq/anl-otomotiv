"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Filter,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { Breadcrumb } from "./Breadcrumb";
import { Pagination } from "./Pagination";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { buildPartRequestWhatsAppMessage, buildProductWhatsAppMessage } from "@/lib/whatsapp";
import type { CatalogProduct, CatalogQueryResponse } from "@/lib/catalog-types";

const PAGE_SIZE = 24;

export function CatalogClient() {
  const { db, openWhatsApp } = useSiteData();
  const searchParams = useSearchParams();
  const gridTopRef = useRef<HTMLDivElement>(null);

  const [brandId, setBrandId] = useState("");
  const [modelName, setModelName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [oemQuery, setOemQuery] = useState("");
  const [nameQuery, setNameQuery] = useState("");
  const [conditionFilter, setConditionFilter] = useState("");
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [initializedFromUrl, setInitializedFromUrl] = useState(false);

  const [items, setItems] = useState<CatalogProduct[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [excelTotal, setExcelTotal] = useState(0);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [brandCounts, setBrandCounts] = useState<Record<string, number>>({});
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const publishedBrands = useMemo(
    () => db.brands.filter((b) => b.status === "published").sort((a, b) => a.order - b.order),
    [db.brands]
  );
  const publishedCategories = useMemo(
    () => db.categories.filter((c) => c.status === "published").sort((a, b) => a.order - b.order),
    [db.categories]
  );

  const availableConditions = useMemo(() => {
    const set = new Set<string>();
    db.products.forEach((p) => {
      if (p.status === "published" && p.condition && p.condition.trim()) {
        set.add(p.condition.trim());
      }
    });
    return Array.from(set);
  }, [db.products]);

  // Sync URL query parameters
  useEffect(() => {
    const katSlug = searchParams.get("kategori");
    if (katSlug) {
      const cat = publishedCategories.find((c) => c.slug === katSlug || c.id === katSlug);
      setCategoryId(cat ? cat.id : "");
    }
    const markaSlug = searchParams.get("marka");
    if (markaSlug) {
      if (markaSlug === "universal") {
        setBrandId("universal");
      } else {
        const br = publishedBrands.find((b) => b.slug === markaSlug || b.id === markaSlug);
        setBrandId(br ? br.id : "");
      }
    }
    const modelParam = searchParams.get("model");
    if (modelParam) setModelName(modelParam);
    const oemParam = searchParams.get("oem");
    if (oemParam) setOemQuery(oemParam);
    const ara = searchParams.get("ara");
    if (ara) setNameQuery(ara);
    const pageParam = parseInt(searchParams.get("sayfa") || "1", 10);
    if (!Number.isNaN(pageParam) && pageParam > 0) setPage(pageParam);
    setInitializedFromUrl(true);
  }, [searchParams, publishedCategories, publishedBrands]);

  // Debounced API fetch
  useEffect(() => {
    if (!initializedFromUrl) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const sp = new URLSearchParams();
        if (nameQuery.trim()) sp.set("q", nameQuery.trim());
        if (oemQuery.trim()) sp.set("oem", oemQuery.trim());
        if (brandId) sp.set("brand", brandId);
        if (modelName) sp.set("model", modelName);
        if (categoryId) sp.set("category", categoryId);
        if (conditionFilter) sp.set("condition", conditionFilter);
        sp.set("page", String(page));
        sp.set("limit", String(PAGE_SIZE));

        const res = await fetch(`/api/katalog/?${sp.toString()}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Katalog yüklenemedi.");
        const data = (await res.json()) as CatalogQueryResponse;
        setItems(data.items);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setExcelTotal(data.excelTotal);
        setAvailableModels(data.models);
        setBrandCounts(data.brandCounts);
        setCategoryCounts(data.categoryCounts);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Ürün listesi yüklenirken bir sorun oluştu. Lütfen tekrar deneyin.");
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
  }, [initializedFromUrl, brandId, modelName, categoryId, oemQuery, nameQuery, conditionFilter, page]);

  const resetFilters = () => {
    setBrandId("");
    setModelName("");
    setCategoryId("");
    setOemQuery("");
    setNameQuery("");
    setConditionFilter("");
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    gridTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const hasActiveFilter = Boolean(
    brandId || modelName || categoryId || oemQuery || nameQuery || conditionFilter
  );

  const filterFormContent = (
    <div className="space-y-4">
      <div>
        <label htmlFor="cat-name" className="mb-1 block text-xs font-bold text-zinc-600">
          Ürün Adı / Kod / Model
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            id="cat-name"
            type="text"
            value={nameQuery}
            onChange={(e) => {
              setNameQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Örn: tampon, far, FH12, F40.4001..."
            className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white pr-3 pl-9 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="cat-oem" className="mb-1 block text-xs font-bold text-zinc-600">
          OEM Numarası / Parça Kodu
        </label>
        <input
          id="cat-oem"
          type="text"
          value={oemQuery}
          onChange={(e) => {
            setOemQuery(e.target.value);
            setPage(1);
          }}
          placeholder="Örn: 1660079, JC46..."
          className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white px-3 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="cat-brand" className="mb-1 block text-xs font-bold text-zinc-600">
          Araç Markası
        </label>
        <select
          id="cat-brand"
          value={brandId}
          onChange={(e) => {
            setBrandId(e.target.value);
            setModelName("");
            setPage(1);
          }}
          className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white px-3 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
        >
          <option value="">Tüm Markalar</option>
          {publishedBrands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
              {brandCounts[b.id] ? ` (${brandCounts[b.id].toLocaleString("tr-TR")})` : ""}
            </option>
          ))}
          {brandCounts.universal ? (
            <option value="universal">
              Universal ({brandCounts.universal.toLocaleString("tr-TR")})
            </option>
          ) : null}
        </select>
      </div>

      <div>
        <label htmlFor="cat-model" className="mb-1 block text-xs font-bold text-zinc-600">
          Araç Modeli
        </label>
        <select
          id="cat-model"
          value={modelName}
          onChange={(e) => {
            setModelName(e.target.value);
            setPage(1);
          }}
          disabled={!brandId}
          className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white px-3 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none disabled:bg-[#F5F5F5] disabled:text-zinc-400"
        >
          <option value="">{brandId ? "Tüm Modeller" : "Önce Marka Seçin"}</option>
          {availableModels.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="cat-category" className="mb-1 block text-xs font-bold text-zinc-600">
          Parça Kategorisi
        </label>
        <select
          id="cat-category"
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setPage(1);
          }}
          className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white px-3 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
        >
          <option value="">Tüm Kategoriler</option>
          {publishedCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
              {categoryCounts[c.id] ? ` (${categoryCounts[c.id].toLocaleString("tr-TR")})` : ""}
            </option>
          ))}
        </select>
      </div>

      {availableConditions.length > 0 && (
        <div>
          <label htmlFor="cat-condition" className="mb-1 block text-xs font-bold text-zinc-600">
            Ürün Durumu
          </label>
          <select
            id="cat-condition"
            value={conditionFilter}
            onChange={(e) => {
              setConditionFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white px-3 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
          >
            <option value="">Tümü</option>
            {availableConditions.map((cond) => (
              <option key={cond} value={cond}>
                {cond}
              </option>
            ))}
          </select>
        </div>
      )}

      {hasActiveFilter && (
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-[#F5F5F5] px-3 py-2.5 text-xs font-bold text-[#101114] transition hover:bg-zinc-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Filtreleri Temizle
        </button>
      )}
    </div>
  );

  return (
    <div className="bg-white pb-16">
      {/* Page Header */}
      <div className="border-b border-[#E4E4E7] bg-[#F5F5F5]/75 py-8">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Yedek Parçalar" }]} />
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#101114] sm:text-4xl">
                Yedek Parça <span className="text-[#E50914]">Kataloğu</span>
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-zinc-600">
                {excelTotal > 0 ? (
                  <>
                    Katalogda{" "}
                    <strong className="text-[#101114]">
                      {excelTotal.toLocaleString("tr-TR")}+ ağır vasıta yedek parça
                    </strong>{" "}
                    kaydı bulunur.{" "}
                  </>
                ) : null}
                Marka, model, ürün kodu veya OEM numarasına göre arayın; WhatsApp üzerinden fiyat
                ve stok teyidi alın.
              </p>
            </div>
            <Link
              href="/parca-talebi"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E50914] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#B80000] sm:text-sm"
            >
              Özel Parça Talebi Oluştur
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* All 12 Categories Quick Strip */}
      <div className="border-b border-[#E4E4E7] bg-white py-6">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-[#101114]">
              Tüm Parça Kategorileri ({publishedCategories.length})
            </h2>
            {categoryId && (
              <button
                type="button"
                onClick={() => {
                  setCategoryId("");
                  setPage(1);
                }}
                className="text-xs font-bold text-[#E50914] hover:underline"
              >
                Tümünü Göster
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12">
            {publishedCategories.map((cat) => {
              const selected = categoryId === cat.id;
              const count = categoryCounts[cat.id];
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategoryId(selected ? "" : cat.id);
                    setPage(1);
                  }}
                  className={`group flex flex-col items-center rounded-xl border p-2 text-center transition ${
                    selected
                      ? "border-[#E50914] bg-[#E50914]/5 ring-1 ring-[#E50914]"
                      : "border-[#E4E4E7] bg-white hover:border-[#E50914]"
                  }`}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="h-11 w-11 object-contain"
                  />
                  <span className="mt-1.5 line-clamp-2 text-[10.5px] leading-tight font-bold text-[#101114]">
                    {cat.name}
                  </span>
                  {typeof count === "number" && count > 0 && (
                    <span className="mt-0.5 text-[10px] font-semibold text-zinc-400">
                      {count.toLocaleString("tr-TR")}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Catalog Layout: Sidebar + Product Grid */}
      <div ref={gridTopRef} className="mx-auto max-w-[1280px] scroll-mt-24 px-4 pt-8 sm:px-6 lg:px-8">
        {/* Mobile Filter Trigger */}
        <div className="mb-4 flex items-center justify-between lg:hidden">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-bold text-[#101114] shadow-sm"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#E50914]" />
            Filtreler
            {hasActiveFilter && <span className="h-2 w-2 rounded-full bg-[#E50914]" />}
          </button>
          <span className="text-xs font-semibold text-zinc-500">
            {total.toLocaleString("tr-TR")} kayıt bulundu
          </span>
        </div>

        {/* Mobile Filter Drawer */}
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFilterOpen(false)} />
            <div className="relative z-10 flex h-full w-full max-w-xs flex-col bg-white p-5 shadow-2xl">
              <div className="mb-4 flex items-center justify-between border-b border-[#E4E4E7] pb-3">
                <h3 className="font-display flex items-center gap-2 text-lg font-extrabold text-[#101114]">
                  <Filter className="h-4 w-4 text-[#E50914]" />
                  Filtrele
                </h3>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Filtre panelini kapat"
                  className="rounded-lg p-1.5 text-zinc-500 hover:bg-[#F5F5F5]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">{filterFormContent}</div>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="mt-4 w-full rounded-xl bg-[#E50914] py-3 text-sm font-bold text-white"
              >
                Sonuçları Göster ({total.toLocaleString("tr-TR")})
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-28 rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-sm">
              <h2 className="font-display mb-4 flex items-center gap-2 border-b border-[#F5F5F5] pb-3 text-lg font-extrabold text-[#101114]">
                <Filter className="h-4 w-4 text-[#E50914]" />
                Parça Filtreleri
              </h2>
              {filterFormContent}
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-zinc-600">
                Toplam <strong className="text-[#101114]">{total.toLocaleString("tr-TR")}</strong>{" "}
                ürün listeleniyor
                {totalPages > 1 && (
                  <span className="ml-2 text-xs text-zinc-500">
                    (Sayfa {page} / {totalPages})
                  </span>
                )}
              </p>
              {loading && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E50914]" />
                  Aranıyor...
                </span>
              )}
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-[#B80000]">
                {error}
              </div>
            )}

            {loading && items.length === 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-80 animate-pulse rounded-2xl border border-[#E4E4E7] bg-[#F5F5F5]"
                  />
                ))}
              </div>
            ) : items.length > 0 ? (
              <>
                <div
                  className={`grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${
                    loading ? "opacity-65" : "opacity-100"
                  }`}
                >
                  {items.map((product) => {
                    const modelSummary = product.models.slice(0, 2).join(", ");
                    const extraModelCount = Math.max(product.models.length - 2, 0);
                    const primaryOems = product.oemNumbers.slice(0, 2).join(", ");
                    const extraOemCount = Math.max(product.oemNumbers.length - 2, 0);
                    const productUrl =
                      typeof window !== "undefined"
                        ? `${window.location.origin}/urunler/${product.slug}/`
                        : `${db.seo.siteUrl}/urunler/${product.slug}/`;

                    return (
                      <article
                        key={product.id}
                        className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-[0_2px_10px_rgba(16,17,20,0.04)] transition hover:border-[#E50914] hover:shadow-md"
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
                            className="h-full w-full object-contain transition-transform duration-300 hover:scale-105"
                          />
                          {product.productCode && (
                            <span className="absolute top-2.5 left-2.5 rounded bg-[#101114]/85 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white">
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
                              {product.brandName && (
                                <span className="rounded-md bg-[#E50914]/8 px-2 py-0.5 text-[11px] font-bold text-[#E50914]">
                                  {product.brandName}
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
                              <h3 className="mt-2 line-clamp-2 text-[15px] leading-snug font-bold text-[#101114] transition hover:text-[#E50914]">
                                {product.name}
                              </h3>
                            </Link>

                            {primaryOems && (
                              <p className="mt-1.5 text-xs font-medium text-zinc-500">
                                OEM:{" "}
                                <span className="font-semibold text-[#101114]">{primaryOems}</span>
                                {extraOemCount > 0 && (
                                  <span className="ml-1 text-[11px] text-zinc-400">
                                    +{extraOemCount}
                                  </span>
                                )}
                              </p>
                            )}

                            {modelSummary && (
                              <p className="mt-1 line-clamp-1 text-xs text-zinc-600">
                                {modelSummary}
                                {extraModelCount > 0 ? ` +${extraModelCount} model` : ""}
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
                                    brandName: product.brandName,
                                    modelName: product.models.join(", "),
                                    quantity: 1,
                                    productUrl,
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
                      </article>
                    );
                  })}
                </div>

                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                  disabled={loading}
                />
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#E4E4E7] bg-[#F5F5F5]/60 p-10 text-center">
                <p className="text-base font-bold text-[#101114]">
                  Aradığınız parçayı bulamadınız mı? WhatsApp üzerinden bize ulaşabilirsiniz.
                </p>
                <p className="mt-1.5 text-sm text-zinc-600">
                  Seçtiğiniz filtrelere uygun kayıtlı ürün bulunamadı. Aradığınız parçanın bilgilerini
                  bize iletin, sizin için kontrol edelim.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      openWhatsApp(
                        buildPartRequestWhatsAppMessage({
                          brandName: brandId
                            ? brandId === "universal"
                              ? "Universal"
                              : publishedBrands.find((b) => b.id === brandId)?.name
                            : undefined,
                          modelName: modelName || undefined,
                          oemNumber: oemQuery.trim() || undefined,
                          partName: nameQuery.trim() || undefined,
                        })
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    WhatsApp&apos;tan Sor
                  </button>
                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="rounded-xl border border-[#E4E4E7] bg-white px-5 py-2.5 text-sm font-bold text-[#101114]"
                    >
                      Filtreleri Sıfırla
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
