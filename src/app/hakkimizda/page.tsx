import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";
import { WhatsAppShowcaseSection } from "@/components/WhatsAppShowcaseSection";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description:
    "ANL Otomotiv, tır, kamyon ve çekici gruplarına yönelik ağır vasıta yedek parça çözümleri sunmaktadır.",
};

export default function HakkimizdaPage() {
  return (
    <div className="bg-white">
      <div className="border-b border-[#E4E4E7] bg-[#F5F5F5]/75 py-8">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Hakkımızda" }]} />
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#101114] sm:text-4xl">
            Ağır Vasıta Yedek Parçada <span className="text-[#E50914]">ANL Otomotiv</span>
          </h1>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="text-base leading-relaxed text-zinc-700 sm:text-lg">
              ANL Otomotiv, tır, kamyon ve çekici gruplarına yönelik yedek parça çözümleri
              sunmaktadır. Araç marka ve modeline uygun parçaların belirlenmesi, ürün bilgisi, fiyat
              ve stok talepleri için müşterileriyle doğrudan iletişim kurmaktadır.
            </p>

            <div className="mt-6 space-y-3">
              {[
                "Tır, kamyon ve çekici gruplarına odaklı yedek parça kataloğu",
                "Marka, model ve OEM numarası üzerinden hızlı parça sorgulama",
                "Doğrudan WhatsApp iletişimi ile fiyat ve stok teyidi",
                "Fren, filtre, debriyaj, süspansiyon, motor ve kabin-elektrik grupları",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5 text-sm text-[#101114]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E50914]" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/yedek-parcalar"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#B80000]"
              >
                Yedek Parçaları İncele
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/parca-talebi"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-5 py-3 text-sm font-bold text-[#101114] transition hover:border-[#E50914] hover:text-[#E50914]"
              >
                Parça Talebi Oluştur
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#101114] shadow-lg">
              <img
                src="/images/anl/02-slider/02-orijinal-filo-desktop.webp"
                alt="ANL Otomotiv ağır vasıta filo"
                className="h-auto w-full object-contain"
              />
            </div>
          </div>
        </div>
      </div>

      <WhatsAppShowcaseSection />
    </div>
  );
}
