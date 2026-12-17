import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";

export const metadata: Metadata = {
  title: "Gizlilik Politikası",
  description: "ANL Otomotiv web sitesi gizlilik politikası.",
};

export default function GizlilikPolitikasiPage() {
  return (
    <div className="bg-white pb-16">
      <div className="border-b border-[#E4E4E7] bg-[#F5F5F5]/75 py-8">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Gizlilik Politikası" }]} />
          <h1 className="font-display text-3xl font-extrabold text-[#101114] sm:text-4xl">
            Gizlilik Politikası
          </h1>
        </div>
      </div>

      <article className="mx-auto max-w-4xl space-y-5 px-4 pt-8 text-sm leading-relaxed text-zinc-700 sm:px-6 lg:px-8">
        <p>
          ANL Otomotiv olarak ziyaretçilerimizin gizliliğine önem veriyoruz. Bu web sitesi, ağır
          vasıta yedek parça ürün kataloğu niteliğinde olup online ödeme veya kredi kartı bilgisi
          toplamaz.
        </p>
        <h2 className="font-display text-xl font-bold text-[#101114]">Toplanan Bilgiler</h2>
        <p>
          Parça arama ve talep formlarına girdiğiniz bilgiler doğrudan tarayıcınız üzerinde WhatsApp
          mesajı oluşturmak için kullanılır. Kendi onayınızla WhatsApp üzerinden gönderdiğiniz
          mesajlar, talep ettiğiniz parça hakkında size geri dönüş yapılabilmesi amacıyla
          değerlendirilir.
        </p>
        <h2 className="font-display text-xl font-bold text-[#101114]">Güvenlik</h2>
        <p>
          Web sitemiz HTTPS şifreleme protokolü ile sunulmakta olup veri güvenliği standartlarına
          uygun şekilde korunmaktadır.
        </p>
      </article>
    </div>
  );
}
