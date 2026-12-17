"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Barcode,
  CheckCircle2,
  ChevronRight,
  Search,
  Truck,
} from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { buildPartRequestWhatsAppMessage, buildProductWhatsAppMessage } from "@/lib/whatsapp";

type SearchTab = "vehicle" | "oem";

export function SmartPartFinder() {
  const { db, openWhatsApp } = useSiteData();
  const [tab, setTab] = useState<SearchTab>("vehicle");
  const [brandId, setBrandId] = useState("");
  const [modelId, setModelId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [oemQuery, setOemQuery] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const publishedBrands = useMemo(
    () => db.brands.filter((b) => b.status === "published").sort((a, b) => a.order - b.order),
    [db.brands]
  );

  const publishedCategories = useMemo(
    () => db.categories.filter((c) => c.status === "published").sort((a, b) => a.order - b.order),
    [db.categories]
  );

  const availableModels = useMemo(() => {
    if (!brandId) return [];
    return db.models.filter((m) => m.status === "published" && m.brandId === brandId);
  }, [db.models, brandId]);

  const publishedProducts = useMemo(
    () => db.products.filter((p) => p.status === "published"),
    [db.products]
  );

  const [results, setResults] = useState(publishedProducts.slice(0, 1));

  const getBrandName = (id: string) => db.brands.find((b) => b.id === id)?.name ?? "";
  const getCategoryName = (id: string) => db.categories.find((c) => c.id === id)?.name ?? "";
  const getModelNames = (ids: string[]) =>
    ids
      .map((id) => db.models.find((m) => m.id === id)?.name)
      .filter(Boolean)
      .join(", ");

  const handleBrandChange = (nextBrandId: string) => {
    setBrandId(nextBrandId);
    setModelId("");
    setValidationError(null);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (tab === "vehicle") {
      if (!brandId && !categoryId) {
        setValidationError("Lütfen arama yapmak için en az bir araç markası veya parça kategorisi seçin.");
        return;
      }

      const matched = publishedProducts.filter((p) => {
        if (brandId && p.brandId !== brandId) return false;
        if (modelId && !p.modelIds.includes(modelId)) return false;
        if (categoryId && p.categoryId !== categoryId) return false;
        return true;
      });
      setResults(matched);
      setHasSearched(true);
    } else {
      const cleaned = oemQuery.trim();
      if (cleaned.length < 2) {
        setValidationError("Lütfen en az 2 karakterli geçerli bir OEM veya parça numarası girin.");
        return;
      }
      const norm = cleaned.toLowerCase();
      const matched = publishedProducts.filter((p) => {
        return (
          p.oemNumber.toLowerCase().includes(norm) ||
          p.productCode.toLowerCase().includes(norm) ||
          p.name.toLowerCase().includes(norm)
        );
      });
      setResults(matched);
      setHasSearched(true);
    }
  };

  const displayList = hasSearched ? results : publishedProducts.slice(0, 1);

  return (
    <section
      id="parca-bul"
      aria-label="Akıllı Yedek Parça Bulucu"
      className="relative z-20 mx-auto -mt-7 max-w-[1280px] px-4 sm:px-6 lg:-mt-10 lg:px-8"
    >
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-[0_14px_40px_rgba(16,17,20,0.09)] sm:p-6 lg:p-7">
        {/* Top Row: Heading + Tabs + Search Controls */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
          {/* Left Title */}
          <div className="lg:col-span-4">
            <h2 className="font-display text-[28px] leading-[1.08] font-extrabold tracking-tight text-[#101114] sm:text-[32px]">
              Aradığınız{" "}
              <span className="text-[#E50914]">Yedek Parçayı</span> Hemen Bulun
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 sm:text-sm">
              Araç markası, model veya OEM numarası ile kayıtlı yedek parçaları hızlıca listeleyin.
            </p>
          </div>

          {/* Right Form Area */}
          <div className="lg:col-span-8">
            {/* Tabs */}
            <div
              role="tablist"
              aria-label="Arama yöntemi"
              className="grid grid-cols-2 gap-2 rounded-xl bg-[#F5F5F5] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === "vehicle"}
                onClick={() => {
                  setTab("vehicle");
                  setValidationError(null);
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
                  tab === "vehicle"
                    ? "bg-[#E50914] text-white shadow-sm"
                    : "text-[#101114] hover:bg-white/70"
                }`}
              >
                <Truck className="h-4 w-4 shrink-0" />
                <span>Marka / Model ile Ara</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={tab === "oem"}
                onClick={() => {
                  setTab("oem");
                  setValidationError(null);
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
                  tab === "oem"
                    ? "bg-[#E50914] text-white shadow-sm"
                    : "text-[#101114] hover:bg-white/70"
                }`}
              >
                <Barcode className="h-4 w-4 shrink-0" />
                <span>OEM Numarası ile Ara</span>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSearch} className="mt-3.5">
              {tab === "vehicle" ? (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label htmlFor="finder-brand" className="mb-1 block text-[11px] font-semibold text-zinc-500">
                      Araç Markası
                    </label>
                    <select
                      id="finder-brand"
                      value={brandId}
                      onChange={(e) => handleBrandChange(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#E4E4E7] bg-white px-3 text-sm font-medium text-[#101114] focus:border-[#E50914] focus:outline-none"
                    >
                      <option value="">Marka Seçin</option>
                      {publishedBrands.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="finder-model" className="mb-1 block text-[11px] font-semibold text-zinc-500">
                      Araç Modeli
                    </label>
                    <select
                      id="finder-model"
                      value={modelId}
                      onChange={(e) => setModelId(e.target.value)}
                      disabled={!brandId}
                      className="h-11 w-full rounded-xl border border-[#E4E4E7] bg-white px-3 text-sm font-medium text-[#101114] focus:border-[#E50914] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F5F5F5] disabled:text-zinc-400"
                    >
                      <option value="">
                        {brandId ? "Tüm Modeller" : "Önce Marka Seçin"}
                      </option>
                      {availableModels.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="finder-category" className="mb-1 block text-[11px] font-semibold text-zinc-500">
                      Parça Kategorisi
                    </label>
                    <select
                      id="finder-category"
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#E4E4E7] bg-white px-3 text-sm font-medium text-[#101114] focus:border-[#E50914] focus:outline-none"
                    >
                      <option value="">Tüm Kategoriler</option>
                      {publishedCategories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#E50914] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#B80000]"
                    >
                      <Search className="h-4 w-4" />
                      Parça Ara
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <div className="flex-1">
                    <label htmlFor="finder-oem" className="mb-1 block text-[11px] font-semibold text-zinc-500">
                      OEM Numarası veya Parça Kodu
                    </label>
                    <input
                      id="finder-oem"
                      type="text"
                      value={oemQuery}
                      onChange={(e) => {
                        setOemQuery(e.target.value);
                        setValidationError(null);
                      }}
                      placeholder="Örn: OEM numarası veya parça adını yazın..."
                      className="h-11 w-full rounded-xl border border-[#E4E4E7] bg-white px-3.5 text-sm font-medium text-[#101114] placeholder:text-zinc-400 focus:border-[#E50914] focus:outline-none"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#E50914] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#B80000] sm:w-auto"
                    >
                      <Search className="h-4 w-4" />
                      Parça Ara
                    </button>
                  </div>
                </div>
              )}

              {validationError && (
                <div
                  role="alert"
                  className="mt-2.5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[#B80000]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Search Results Strip */}
        <div className="mt-5 border-t border-[#E4E4E7] pt-4">
          {displayList.length > 0 ? (
            <div className="space-y-3">
              {displayList.slice(0, 4).map((product) => {
                const brandName = getBrandName(product.brandId);
                const categoryName = getCategoryName(product.categoryId);
                const modelNames = getModelNames(product.modelIds);
                const productUrl =
                  typeof window !== "undefined"
                    ? `${window.location.origin}/urunler/${product.slug}/`
                    : `${db.seo.siteUrl}/urunler/${product.slug}/`;

                return (
                  <div
                    key={product.id}
                    className="flex flex-col gap-3 rounded-xl border border-[#E4E4E7] bg-[#F5F5F5]/65 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E4E4E7] bg-white p-1.5">
                        <img
                          src={product.images[0] || "/images/anl/05-urun-ornekleri/fren-balatasi-takimi.webp"}
                          alt={product.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                          {hasSearched ? "Arama Sonucu" : "Örnek Katalog Kaydı"}
                        </span>
                        <h3 className="truncate text-base font-bold text-[#101114]">
                          {product.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-zinc-600">
                          {[brandName, modelNames, categoryName].filter(Boolean).join(" • ")}
                          {product.oemNumber ? ` • OEM: ${product.oemNumber}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                      {product.compatibilityVerified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Uyumlu Parça
                        </span>
                      )}

                      <Link
                        href={`/urunler/${product.slug}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-bold text-[#101114] transition hover:border-[#E50914] hover:text-[#E50914]"
                      >
                        Detayı Gör
                        <ChevronRight className="h-3.5 w-3.5" />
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
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#1ebe5d]"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5" />
                        WhatsApp&apos;tan Sor
                      </button>
                    </div>
                  </div>
                );
              })}

              {hasSearched && displayList.length > 4 && (
                <div className="text-right">
                  <Link
                    href="/yedek-parcalar"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#E50914] hover:underline"
                  >
                    Tüm sonuçları katalogda gör ({displayList.length})
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-dashed border-[#E4E4E7] bg-[#F5F5F5]/70 px-4 py-4 text-center sm:flex-row sm:text-left">
              <div>
                <p className="text-sm font-bold text-[#101114]">
                  Aradığınız parçayı bulamadınız mı? WhatsApp üzerinden bize ulaşabilirsiniz.
                </p>
                <p className="mt-0.5 text-xs text-zinc-600">
                  Araç marka, model veya OEM bilgisini ilettiğinizde ekibimiz sizin için kontrol eder.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  openWhatsApp(
                    buildPartRequestWhatsAppMessage({
                      brandName: brandId ? getBrandName(brandId) : undefined,
                      modelName: modelId
                        ? db.models.find((m) => m.id === modelId)?.name
                        : undefined,
                      oemNumber: tab === "oem" ? oemQuery.trim() : undefined,
                      partName: categoryId ? getCategoryName(categoryId) : undefined,
                    })
                  )
                }
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#1ebe5d]"
              >
                <WhatsAppIcon className="h-4 w-4" />
                WhatsApp&apos;tan Sor
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
