import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { PartRequestForm } from "@/components/PartRequestForm";

export const metadata: Metadata = {
  title: "Parça Talebi",
  description:
    "Aradığınız tır, kamyon ve çekici yedek parçası için araç bilgilerinizi girin, talebinizi tek tıkla WhatsApp üzerinden ANL Otomotiv'e iletin.",
};

export default function ParcaTalebiPage() {
  return (
    <div className="bg-white pb-16">
      <div className="border-b border-[#E4E4E7] bg-[#F5F5F5]/75 py-8">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Parça Talebi" }]} />
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#101114] sm:text-4xl">
            Yedek Parça <span className="text-[#E50914]">Talebi Oluştur</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-600">
            Aradığınız parçanın araç bilgilerini veya OEM numarasını girin; sistemimiz bilgilerinizi
            düzenli bir WhatsApp mesajına dönüştürerek doğrudan ekibimize iletmenizi sağlar.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6 lg:px-8">
        <PartRequestForm />
      </div>
    </div>
  );
}
