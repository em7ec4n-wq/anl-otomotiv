"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { buildProductWhatsAppMessage } from "@/lib/whatsapp";

export function FeaturedCatalogSection() {
  const { db, openWhatsApp } = useSiteData();
  const products = db.products.filter((p) => p.status === "published").slice(0, 4);

  if (products.length === 0) return null;

  return (
    <section aria-label="Öne Çıkan Katalog Ürünleri" className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#E50914]">
              <span className="h-[2px] w-5 bg-[#E50914]" />
              Dijital Ürün Kataloğu
            </span>
            <h2 className="font-display mt-1 text-[30px] leading-tight font-extrabold tracking-tight text-[#101114] sm:text-[38px]">
              Öne Çıkan{" "}
              <span className="bg-gradient-to-r from-[#E50914] to-[#B80000] bg-clip-text text-transparent">
                Parça Grupları
              </span>
            </h2>
            <p className="mt-1 text-xs text-zinc-600 sm:text-sm">
              Katalog kayıtlarını inceleyin, ilgilendiğiniz parça için tek tıkla WhatsApp üzerinden
              fiyat ve stok bilgisi isteyin.
            </p>
          </div>

          <Link
            href="/yedek-parcalar"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-xs font-bold text-[#101114] shadow-xs transition hover:border-[#E50914] hover:text-[#E50914] sm:text-sm"
          >
            Kataloğun Tamamını Gör
            <ArrowRight className="h-4 w-4 text-[#E50914]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
            const brandName = db.brands.find((b) => b.id === product.brandId)?.name ?? "";
            const catName = db.categories.find((c) => c.id === product.categoryId)?.name ?? "";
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
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-[0_6px_22px_rgba(16,17,20,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#E50914]/60 hover:shadow-[0_18px_36px_rgba(16,17,20,0.1)]"
              >
                <Link
                  href={`/urunler/${product.slug}`}
                  className="relative flex aspect-[4/3] items-center justify-center bg-gradient-to-b from-[#FAFAFC] via-[#F2F3F6] to-[#EAECEF] p-5"
                >
                  <img
                    src={
                      product.images[0] ||
                      "/images/anl/05-urun-ornekleri/fren-balatasi-takimi.webp"
                    }
                    alt={product.name}
                    loading="lazy"
                    className="h-full w-full object-contain drop-shadow-[0_8px_14px_rgba(16,17,20,0.12)] transition-transform duration-300 group-hover:scale-106"
                  />
                  {product.isRepresentativeImage && (
                    <span className="absolute right-2.5 bottom-2.5 rounded-md bg-[#101114]/75 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                      Temsilî Görsel
                    </span>
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {catName && (
                        <span className="rounded-md bg-[#E50914]/8 px-2 py-0.5 text-[11px] font-bold text-[#E50914]">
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
                      <h3 className="mt-2.5 text-[15.5px] leading-snug font-bold text-[#101114] transition group-hover:text-[#E50914]">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="mt-1 text-xs text-zinc-500">
                      {[brandName, modelNames].filter(Boolean).join(" • ")}
                    </p>

                    {product.oemNumber && (
                      <p className="mt-1 text-xs font-semibold text-zinc-700">
                        OEM: {product.oemNumber}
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
                      className="inline-flex items-center justify-center rounded-xl border border-[#E4E4E7] bg-white px-3 py-2.5 text-xs font-bold text-[#101114] transition hover:border-[#E50914] hover:text-[#E50914]"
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
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#25D366] to-[#1ab857] px-3 py-2.5 text-xs font-bold text-white shadow-xs transition hover:brightness-105"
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
      </div>
    </section>
  );
}
