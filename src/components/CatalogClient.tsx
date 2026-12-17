"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { Breadcrumb } from "./Breadcrumb";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { buildPartRequestWhatsAppMessage, buildProductWhatsAppMessage } from "@/lib/whatsapp";

export function CatalogClient() {
  const { db, openWhatsApp } = useSiteData();
  const searchParams = useSearchParams();

  const [brandId, setBrandId] = useState("");
  const [modelId, setModelId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [oemQuery, setOemQuery] = useState("");
  const [nameQuery, setNameQuery] = useState("");
  const [conditionFilter, setConditionFilter] = useState("");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const publishedBrands = useMemo(
    () => db.brands.filter((b) => b.status === "published").sort((a, b) => a.order - b.order),
    [db.brands]
  );
  const publishedCategories = useMemo(
    () => db.categories.filter((c) => c.status === "published").sort((a, b) => a.order - b.order),
    [db.categories]
  );
  const publishedProducts = useMemo(
    () => db.products.filter((p) => p.status === "published"),
    [db.products]
  );

  // Sync URL ?kategori=slug, ?marka=slug, or ?ara=query
  useEffect(() => {
    const katSlug = searchParams.get("kategori");
    if (katSlug) {
      const cat = publishedCategories.find((c) => c.slug === katSlug);
      if (cat) setCategoryId(cat.id);
    }
    const markaSlug = searchParams.get("marka");
    if (markaSlug) {
      const br = publishedBrands.find((b) => b.slug === markaSlug);
      if (br) setBrandId(br.id);
    }
    const ara = searchParams.get("ara");
    if (ara) {
      setNameQuery(ara);
    }
  }, [searchParams, publishedCategories, publishedBrands]);

  const availableModels = useMemo(() => {
    if (!brandId) return [];
    return db.models.filter((m) => m.status === "published" && m.brandId === brandId);
  }, [db.models, brandId]);

  const availableConditions = useMemo(() => {
    const set = new Set<string>();
    publishedProducts.forEach((p) => {
      if (p.condition && p.condition.trim()) set.add(p.condition.trim());
    });
    return Array.from(set);
  }, [publishedProducts]);

  const filteredProducts = useMemo(() => {
    const oemNorm = oemQuery.trim().toLowerCase();
    const nameNorm = nameQuery.trim().toLowerCase();
    return publishedProducts.filter((p) => {
      if (brandId && p.brandId !== brandId) return false;
      if (modelId && !p.modelIds.includes(modelId)) return false;
      if (categoryId && p.categoryId !== categoryId) return false;
      if (conditionFilter && (p.condition ?? "").trim() !== conditionFilter) return false;
      if (
        oemNorm &&
        !p.oemNumber.toLowerCase().includes(oemNorm) &&
        !p.productCode.toLowerCase().includes(oemNorm)
      ) {
        return false;
      }
      if (nameNorm && !p.name.toLowerCase().includes(nameNorm)) return false;
      return true;
    });
  }, [publishedProducts, brandId, modelId, categoryId, conditionFilter, oemQuery, nameQuery]);

  const resetFilters = () => {
    setBrandId("");
    setModelId("");
    setCategoryId("");
    setOemQuery("");
    setNameQuery("");
    setConditionFilter("");
  };

  const hasActiveFilter = Boolean(
    brandId || modelId || categoryId || oemQuery || nameQuery || conditionFilter
  );

  const filterFormContent = (
    <div className="space-y-4">
      <div>
        <label htmlFor="cat-name" className="mb-1 block text-xs font-bold text-zinc-600">
          Ürün Adı
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            id="cat-name"
            type="text"
            value={nameQuery}
            onChange={(e) => setNameQuery(e.target.value)}
            placeholder="Parça adı ara..."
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
          onChange={(e) => setOemQuery(e.target.value)}
          placeholder="OEM veya ürün kodu..."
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
            setModelId("");
          }}
          className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white px-3 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
        >
          <option value="">Tüm Markalar</option>
          {publishedBrands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="cat-model" className="mb-1 block text-xs font-bold text-zinc-600">
          Araç Modeli
        </label>
        <select
          id="cat-model"
          value={modelId}
          onChange={(e) => setModelId(e.target.value)}
          disabled={!brandId}
          className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white px-3 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none disabled:bg-[#F5F5F5] disabled:text-zinc-400"
        >
          <option value="">{brandId ? "Tüm Modeller" : "Önce Marka Seçin"}</option>
          {availableModels.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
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
          onChange={(e) => setCategoryId(e.target.value)}
          className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white px-3 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
        >
          <option value="">Tüm Kategoriler</option>
          {publishedCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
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
            onChange={(e) => setConditionFilter(e.target.value)}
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
                Marka, model, kategori ve OEM numarasına göre filtreleyin; ilgilendiğiniz parça için
                doğrudan WhatsApp üzerinden fiyat ve stok bilgisi alın.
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
                onClick={() => setCategoryId("")}
                className="text-xs font-bold text-[#E50914] hover:underline"
              >
                Tümünü Göster
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12">
            {publishedCategories.map((cat) => {
              const selected = categoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(selected ? "" : cat.id)}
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
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Catalog Layout: Sidebar + Product Grid */}
      <div className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-6 lg:px-8">
        {/* Mobile Filter Trigger */}
        <div className="mb-4 flex items-center justify-between lg:hidden">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-bold text-[#101114] shadow-sm"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#E50914]" />
            Filtreler
            {hasActiveFilter && (
              <span className="h-2 w-2 rounded-full bg-[#E50914]" />
            )}
          </button>
          <span className="text-xs font-semibold text-zinc-500">
            {filteredProducts.length} kayıt listeleniyor
          </span>
        </div>

        {/* Mobile Filter Drawer */}
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setMobileFilterOpen(false)}
            />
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
                Sonuçları Göster ({filteredProducts.length})
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-sm">
              <h2 className="font-display mb-4 flex items-center gap-2 border-b border-[#F5F5F5] pb-3 text-lg font-extrabold text-[#101114]">
                <Filter className="h-4 w-4 text-[#E50914]" />
                Parça Filtreleri
              </h2>
              {filterFormContent}
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            <div className="mb-4 hidden items-center justify-between lg:flex">
              <p className="text-sm font-medium text-zinc-600">
                Toplam <strong className="text-[#101114]">{filteredProducts.length}</strong> ürün
                listeleniyor
              </p>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => {
                  const brandName = db.brands.find((b) => b.id === product.brandId)?.name ?? "";
                  const catName =
                    db.categories.find((c) => c.id === product.categoryId)?.name ?? "";
                  const modelNames = product.modelIds
                    .map((id) => db.models.find((m) => m.id === id)?.name)
                    .filter(Boolean)
                    .join(", ");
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
                        {product.isRepresentativeImage && (
                          <span className="absolute right-2.5 bottom-2.5 rounded bg-black/65 px-2 py-0.5 text-[10px] font-medium text-white">
                            Temsilî Görsel
                          </span>
                        )}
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
                            <h3 className="mt-2 text-base font-bold text-[#101114] transition hover:text-[#E50914]">
                              {product.name}
                            </h3>
                          </Link>

                          {product.oemNumber && (
                            <p className="mt-1 text-xs font-medium text-zinc-500">
                              OEM: <span className="font-semibold text-[#101114]">{product.oemNumber}</span>
                            </p>
                          )}

                          {(brandName || modelNames) && (
                            <p className="mt-1 text-xs text-zinc-600">
                              {[brandName, modelNames].filter(Boolean).join(" • ")}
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
                                  oemNumber: product.oemNumber,
                                  brandName,
                                  modelName: modelNames,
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
                            ? publishedBrands.find((b) => b.id === brandId)?.name
                            : undefined,
                          modelName: modelId
                            ? db.models.find((m) => m.id === modelId)?.name
                            : undefined,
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
