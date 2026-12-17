import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ContactClient } from "@/components/ContactClient";

export const metadata: Metadata = {
  title: "İletişim",
  description:
    "ANL Otomotiv ağır vasıta yedek parça iletişim bilgileri ve WhatsApp talep hattı.",
};

export default function IletisimPage() {
  return (
    <div className="bg-white pb-12">
      <div className="border-b border-[#E4E4E7] bg-[#F5F5F5]/75 py-8">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "İletişim" }]} />
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#101114] sm:text-4xl">
            <span className="text-[#E50914]">ANL Otomotiv</span> İletişim
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-600">
            Yedek parça sorgulama, fiyat ve stok talepleriniz için doğrudan bizimle iletişime
            geçebilirsiniz.
          </p>
        </div>
      </div>

      <ContactClient />
    </div>
  );
}
