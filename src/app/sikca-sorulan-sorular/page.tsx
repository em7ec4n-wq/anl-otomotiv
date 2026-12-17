import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { FaqAccordionSection } from "@/components/FaqAccordionSection";
import { WhatsAppShowcaseSection } from "@/components/WhatsAppShowcaseSection";

export const metadata: Metadata = {
  title: "Sıkça Sorulan Sorular",
  description:
    "ANL Otomotiv ağır vasıta yedek parça sorgulama, OEM numarası ile arama, uyumluluk kontrolü ve WhatsApp üzerinden bilgi alma hakkında sıkça sorulan sorular.",
};

export default function SikcaSorulanSorularPage() {
  return (
    <div className="bg-white">
      <div className="border-b border-[#E4E4E7] bg-[#F5F5F5]/75 py-8">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Sıkça Sorulan Sorular" }]} />
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#101114] sm:text-4xl">
            Sıkça Sorulan <span className="text-[#E50914]">Sorular</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-600">
            Ağır vasıta yedek parça sorgulama, uyumluluk kontrolü ve iletişim süreçlerimiz hakkında
            merak edilenler.
          </p>
        </div>
      </div>

      <div className="pt-8">
        <FaqAccordionSection showAllLink={false} />
      </div>

      <WhatsAppShowcaseSection />
    </div>
  );
}
