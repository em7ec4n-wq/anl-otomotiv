import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { BrandGridSection } from "@/components/BrandGridSection";
import { WhatsAppShowcaseSection } from "@/components/WhatsAppShowcaseSection";

export const metadata: Metadata = {
  title: "Hizmet Verdiğimiz Araç Markaları",
  description:
    "Iveco, Ford Trucks, MAN, DAF, Mercedes-Benz, Scania, Volvo Trucks ve Renault Trucks ağır vasıta yedek parça çözümleri.",
};

export default function MarkalarPage() {
  return (
    <div className="bg-white">
      <div className="border-b border-[#E4E4E7] bg-[#F5F5F5]/70 py-8">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Markalar" }]} />
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#101114] sm:text-4xl">
            Hizmet Verdiğimiz <span className="text-[#E50914]">Araç Markaları</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-600">
            İncelemek istediğiniz ağır vasıta markasını seçerek ilgili araç modellerini ve kayıtlı
            yedek parça çözümlerini görüntüleyebilirsiniz.
          </p>
        </div>
      </div>

      <BrandGridSection />
      <WhatsAppShowcaseSection />
    </div>
  );
}
