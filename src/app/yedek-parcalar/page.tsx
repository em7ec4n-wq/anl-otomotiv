import { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogClient } from "@/components/CatalogClient";

export const metadata: Metadata = {
  title: "Yedek Parça Kataloğu",
  description:
    "Tır, kamyon ve çekici yedek parça kataloğu. Marka, model, kategori ve OEM numarası ile arama yapın, WhatsApp üzerinden fiyat ve stok bilgisi alın.",
};

export default function YedekParcalarPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1280px] px-4 py-16 text-center text-sm text-zinc-500">
          Katalog yükleniyor...
        </div>
      }
    >
      <CatalogClient />
    </Suspense>
  );
}
