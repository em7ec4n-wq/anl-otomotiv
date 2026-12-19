"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Barcode,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Layers,
  Loader2,
  Search,
  Sparkles,
  Truck,
  Wrench,
} from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { buildPartRequestWhatsAppMessage, buildProductWhatsAppMessage } from "@/lib/whatsapp";
import type { CatalogProduct, CatalogQueryResponse } from "@/lib/catalog-types";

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
  const [loading, setLoading] = useState(false);
  const [totalMatches, setTotalMatches] = useState(0);
  const [results, setResults] = useState<CatalogProduct[]>([]);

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

  const initialSample = useMemo<CatalogProduct[]>(() => {
    const first = db.products.find((p) => p.status === "published");
    if (!first) return [];
    const brandName = db.brands.find((b) => b.id === first.brandId)?.name ?? "";
    const categoryName = db.categories.find((c) => c.id === first.categoryId)?.name ?? "";
    const models = first.modelIds
      .map((id) => db.models.find((m) => m.id === id)?.name)
      .filter((m): m is string => Boolean(m));
    return [
      {
        ...first,
        source: "cms",
        brandIds: first.brandId ? [first.brandId] : [],
        brandName,
        categoryName,
        models,
        oemNumbers: first.oemNumber ? [first.oemNumber] : [],
      },
    ];
  }, [db]);

  const getBrandName = (id: string) => db.brands.find((b) => b.id === id)?.name ?? "";
  const getCategoryName = (id: string) => db.categories.find((c) => c.id === id)?.name ?? "";

  const handleBrandChange = (nextBrandId: string) => {
    setBrandId(nextBrandId);
    setModelId("");
    setValidationError(null);
  };

  const fetchMatches = async (params: URLSearchParams) => {
    setLoading(true);
    setValidationError(null);
    try {
      params.set("limit", "4");
      const res = await fetch(`/api/katalog/?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Arama başarısız oldu.");
      const data = (await res.json()) as CatalogQueryResponse;
      setResults(data.items);
      setTotalMatches(data.total);
      setHasSearched(true);
    } catch {
      setValidationError("Arama yapılırken bir bağlantı hatası oluştu. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (tab === "vehicle") {
      if (!brandId && !categoryId) {
        setValidationError("Lütfen arama yapmak için en az bir araç markası veya parça kategorisi seçin.");
        return;
      }
      const sp = new URLSearchParams();
      if (brandId) sp.set("brand", brandId);
      if (modelId) sp.set("model", modelId);
      if (categoryId) sp.set("category", categoryId);
      void fetchMatches(sp);
    } else {
      const cleaned = oemQuery.trim();
      if (cleaned.length < 2) {
        setValidationError("Lütfen en az 2 karakterli geçerli bir OEM veya parça numarası girin.");
        return;
      }
      const sp = new URLSearchParams();
      sp.set("q", cleaned);
      void fetchMatches(sp);
    }
  };

  const viewAllHref = useMemo(() => {
    const sp = new URLSearchParams();
    if (tab === "oem" && oemQuery.trim()) {
      sp.set("ara", oemQuery.trim());
    } else {
      const br = db.brands.find((b) => b.id === brandId);
      const cat = db.categories.find((c) => c.id === categoryId);
      const mdl = db.models.find((m) => m.id === modelId);
      if (br) sp.set("marka", br.slug);
      if (cat) sp.set("kategori", cat.slug);
      if (mdl) sp.set("model", mdl.name);
    }
    const qs = sp.toString();
    return qs ? `/yedek-parcalar/?${qs}` : "/yedek-parcalar/";
  }, [tab, oemQuery, brandId, categoryId, modelId, db.brands, db.categories, db.models]);

  const displayList = hasSearched ? results : initialSample;

  return (
    <section
      id="parca-bul"
      aria-label="Akıllı Yedek Parça Bulucu"
      className="relative z-20 mx-auto -mt-8 max-w-[1280px] px-4 sm:px-6 lg:-mt-12 lg:px-8"
    >
      {/* Gradient Outer Ring */}
      <div className="rounded-[22px] bg-gradient-to-br from-[#E50914]/30 via-[#E4E4E7] to-[#101114]/15 p-[1.5px] shadow-[0_20px_55px_rgba(16,17,20,0.12)]">
        <div className="rounded-[20.5px] bg-gradient-to-b from-white via-white to-[#FAFAFB] p-4 sm:p-6 lg:p-7">
          {/* Top Row: Heading + Modern Segmented Tabs + Custom Select Boxes */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Left Title */}
            <div className="lg:col-span-4">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#E50914]/8 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E50914]">
                <Sparkles className="h-3.5 w-3.5" />
                Akıllı Parça Bulucu
              </div>
              <h2 className="font-display text-[30px] leading-[1.04] font-extrabold tracking-tight text-[#101114] sm:text-[34px]">
                Aradığınız{" "}
                <span className="bg-gradient-to-r from-[#E50914] to-[#B80000] bg-clip-text text-transparent">
                  Yedek Parçayı
                </span>{" "}
                Hemen Bulun
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-zinc-600 sm:text-sm">
                4.200+ kayıtlı parça arasında araç markası, model, ürün kodu veya OEM numarası ile
                saniyeler içinde arama yapın.
              </p>
            </div>

            {/* Right Form Area */}
            <div className="lg:col-span-8">
              {/* Modern Segmented Tabs */}
              <div
                role="tablist"
                aria-label="Arama yöntemi"
                className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#E4E4E7] bg-[#F4F4F6] p-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "vehicle"}
                  onClick={() => {
                    setTab("vehicle");
                    setValidationError(null);
                  }}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition-all sm:text-sm ${
                    tab === "vehicle"
                      ? "bg-gradient-to-r from-[#E50914] to-[#B80000] text-white shadow-[0_6px_18px_rgba(229,9,20,0.32)]"
                      : "text-zinc-700 hover:bg-white hover:text-[#101114]"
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
                  className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition-all sm:text-sm ${
                    tab === "oem"
                      ? "bg-gradient-to-r from-[#E50914] to-[#B80000] text-white shadow-[0_6px_18px_rgba(229,9,20,0.32)]"
                      : "text-zinc-700 hover:bg-white hover:text-[#101114]"
                  }`}
                >
                  <Barcode className="h-4 w-4 shrink-0" />
                  <span>OEM Numarası ile Ara</span>
                </button>
              </div>

              {/* Modernized Input / Select Boxes */}
              <form onSubmit={handleSearch} className="mt-4">
                {tab === "vehicle" ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Brand Custom Box */}
                    <div className="group relative rounded-2xl border border-[#E4E4E7] bg-gradient-to-b from-[#F9F9FB] to-white px-3.5 py-2.5 transition-all hover:border-zinc-300 focus-within:border-[#E50914] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#E50914]/10">
                      <label
                        htmlFor="finder-brand"
                        className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-zinc-500 group-focus-within:text-[#E50914]"
                      >
                        <Truck className="h-3.5 w-3.5" />
                        Araç Markası
                      </label>
                      <div className="relative mt-0.5">
                        <select
                          id="finder-brand"
                          value={brandId}
                          onChange={(e) => handleBrandChange(e.target.value)}
                          className="w-full appearance-none bg-transparent pr-6 text-sm font-bold text-[#101114] focus:outline-none"
                        >
                          <option value="">Marka Seçin</option>
                          {publishedBrands.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute top-1/2 right-0 h-4 w-4 -translate-y-1/2 text-zinc-400 transition-colors group-focus-within:text-[#E50914]" />
                      </div>
                    </div>

                    {/* Model Custom Box */}
                    <div
                      className={`group relative rounded-2xl border px-3.5 py-2.5 transition-all ${
                        brandId
                          ? "border-[#E4E4E7] bg-gradient-to-b from-[#F9F9FB] to-white hover:border-zinc-300 focus-within:border-[#E50914] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#E50914]/10"
                          : "border-[#E4E4E7]/80 bg-[#F4F4F6]/80 opacity-80"
                      }`}
                    >
                      <label
                        htmlFor="finder-model"
                        className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-zinc-500 group-focus-within:text-[#E50914]"
                      >
                        <Layers className="h-3.5 w-3.5" />
                        Araç Modeli
                      </label>
                      <div className="relative mt-0.5">
                        <select
                          id="finder-model"
                          value={modelId}
                          onChange={(e) => setModelId(e.target.value)}
                          disabled={!brandId}
                          className="w-full appearance-none bg-transparent pr-6 text-sm font-bold text-[#101114] focus:outline-none disabled:cursor-not-allowed disabled:text-zinc-400"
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
                        <ChevronDown className="pointer-events-none absolute top-1/2 right-0 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                      </div>
                    </div>

                    {/* Category Custom Box */}
                    <div className="group relative rounded-2xl border border-[#E4E4E7] bg-gradient-to-b from-[#F9F9FB] to-white px-3.5 py-2.5 transition-all hover:border-zinc-300 focus-within:border-[#E50914] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#E50914]/10">
                      <label
                        htmlFor="finder-category"
                        className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-zinc-500 group-focus-within:text-[#E50914]"
                      >
                        <Wrench className="h-3.5 w-3.5" />
                        Parça Grubu
                      </label>
                      <div className="relative mt-0.5">
                        <select
                          id="finder-category"
                          value={categoryId}
                          onChange={(e) => setCategoryId(e.target.value)}
                          className="w-full appearance-none bg-transparent pr-6 text-sm font-bold text-[#101114] focus:outline-none"
                        >
                          <option value="">Tüm Kategoriler</option>
                          {publishedCategories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute top-1/2 right-0 h-4 w-4 -translate-y-1/2 text-zinc-400 transition-colors group-focus-within:text-[#E50914]" />
                      </div>
                    </div>

                    {/* Submit CTA */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex min-h-[60px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E50914] to-[#B80000] px-5 text-sm font-extrabold tracking-wide text-white shadow-[0_10px_24px_rgba(229,9,20,0.34)] transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(229,9,20,0.42)] active:translate-y-0 disabled:opacity-75"
                    >
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Search className="h-4 w-4" />
                      )}
                      Parça Ara
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="group flex-1 rounded-2xl border border-[#E4E4E7] bg-gradient-to-b from-[#F9F9FB] to-white px-4 py-2.5 transition-all hover:border-zinc-300 focus-within:border-[#E50914] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#E50914]/10">
                      <label
                        htmlFor="finder-oem"
                        className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-zinc-500 group-focus-within:text-[#E50914]"
                      >
                        <Barcode className="h-3.5 w-3.5" />
                        OEM Numarası, Ürün Kodu veya Parça Adı
                      </label>
                      <input
                        id="finder-oem"
                        type="text"
                        value={oemQuery}
                        onChange={(e) => {
                          setOemQuery(e.target.value);
                          setValidationError(null);
                        }}
                        placeholder="Örn: 1660079, F40.4001 veya tampon..."
                        className="mt-0.5 w-full bg-transparent text-sm font-bold text-[#101114] placeholder:font-normal placeholder:text-zinc-400 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex min-h-[60px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E50914] to-[#B80000] px-7 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(229,9,20,0.34)] transition-all hover:-translate-y-0.5 disabled:opacity-75"
                    >
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Search className="h-4 w-4" />
                      )}
                      Parça Ara
                    </button>
                  </div>
                )}

                {validationError && (
                  <div
                    role="alert"
                    className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-[#B80000]"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{validationError}</span>
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Search Results Strip */}
          <div className="mt-5 border-t border-[#E4E4E7]/80 pt-4">
            {hasSearched && totalMatches > 0 && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-zinc-600">
                  <strong className="text-[#101114]">{totalMatches.toLocaleString("tr-TR")}</strong>{" "}
                  eşleşen parça bulundu
                </p>
                {totalMatches > 4 && (
                  <Link
                    href={viewAllHref}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#E50914] hover:underline"
                  >
                    Tüm {totalMatches.toLocaleString("tr-TR")} Sonucu Gör
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            )}

            {displayList.length > 0 ? (
              <div className="space-y-3">
                {displayList.slice(0, 4).map((product) => {
                  const modelSummary = product.models.slice(0, 2).join(", ");
                  const primaryOems = product.oemNumbers.slice(0, 2).join(", ");
                  const productUrl =
                    typeof window !== "undefined"
                      ? `${window.location.origin}/urunler/${product.slug}/`
                      : `${db.seo.siteUrl}/urunler/${product.slug}/`;

                  return (
                    <div
                      key={product.id}
                      className="flex flex-col gap-3 rounded-2xl border border-[#E4E4E7] bg-gradient-to-r from-[#F8F8FA] via-white to-[#F8F8FA] p-3.5 transition hover:border-[#E50914]/40 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E4E4E7] bg-white p-1.5 shadow-xs">
                          <img
                            src={
                              product.images[0] ||
                              "/images/anl/05-urun-ornekleri/fren-balatasi-takimi.webp"
                            }
                            alt={product.name}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-block rounded bg-[#E50914]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E50914]">
                              {hasSearched ? "Arama Sonucu" : "Örnek Katalog Kaydı"}
                            </span>
                            {product.productCode && (
                              <span className="inline-block rounded bg-zinc-200/80 px-2 py-0.5 text-[10px] font-bold text-[#101114]">
                                {product.productCode}
                              </span>
                            )}
                          </div>
                          <h3 className="mt-0.5 truncate text-base font-bold text-[#101114]">
                            {product.name}
                          </h3>
                          <p className="mt-0.5 truncate text-xs text-zinc-600">
                            {[product.brandName, modelSummary, product.categoryName]
                              .filter(Boolean)
                              .join(" • ")}
                            {primaryOems ? ` • OEM: ${primaryOems}` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        {db.general.showPricesWhenAvailable && product.price.trim() && (
                          <span className="font-display text-lg font-extrabold text-[#E50914]">
                            {product.price}
                          </span>
                        )}

                        {product.compatibilityVerified && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Uyumlu Parça
                          </span>
                        )}

                        <Link
                          href={`/urunler/${product.slug}`}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-xs font-bold text-[#101114] transition hover:border-[#E50914] hover:text-[#E50914]"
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
                                productCode: product.productCode,
                                oemNumber: product.oemNumber,
                                brandName: product.brandName,
                                modelName: product.models.join(", "),
                                quantity: 1,
                                productUrl,
                              })
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#25D366] to-[#1ab857] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-105"
                        >
                          <WhatsAppIcon className="h-3.5 w-3.5" />
                          WhatsApp&apos;tan Sor
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-dashed border-[#E4E4E7] bg-gradient-to-r from-[#F8F8FA] to-white px-5 py-4 text-center sm:flex-row sm:text-left">
                <div>
                  <p className="text-sm font-bold text-[#101114]">
                    Aradığınız parçayı bulamadınız mı? WhatsApp üzerinden bize ulaşabilirsiniz.
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-600">
                    Araç marka, model veya OEM bilgisini ilettiğinizde ekibimiz sizin için kontrol
                    eder.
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
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#25D366] to-[#1ab857] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-105"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  WhatsApp&apos;tan Sor
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
