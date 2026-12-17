import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";

export const metadata: Metadata = {
  title: "Yasal Bilgilendirme",
  description:
    "ANL Otomotiv ve Cibi Ajans sorumluluk sınırları ile WhatsApp üzerinden yapılan satışlara ilişkin yasal bilgilendirme.",
};

export default function YasalBilgilendirmePage() {
  return (
    <div className="bg-white pb-16">
      <div className="border-b border-[#E4E4E7] bg-[#F5F5F5]/75 py-8">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Yasal Bilgilendirme" }]} />
          <h1 className="font-display text-3xl font-extrabold text-[#101114] sm:text-4xl">
            Yasal Bilgilendirme
          </h1>
        </div>
      </div>

      <article className="mx-auto max-w-4xl space-y-6 px-4 pt-8 text-sm leading-relaxed text-zinc-700 sm:px-6 lg:px-8">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#101114]">
            1. Faaliyet ve Sorumluluk Sınırları
          </h2>
          <p>
            Bu web sitesinde tanıtılan tüm ağır vasıta yedek parça ürünleri, parça uyumluluk
            bilgileri, fiyatlandırma, stok durumu, satış, kargo ve satış sonrası hizmetlerden{" "}
            <strong>ANL Otomotiv</strong> kendi ticari faaliyetleri kapsamında sorumludur.
          </p>
          <p>
            Web sitesinin arayüz tasarımı, yazılım geliştirme ve teknik altyapı hizmetlerinden{" "}
            <strong>Cibi Ajans</strong> yalnızca kendi tasarım ve geliştirme faaliyetleri
            kapsamında sorumludur; ürün satışı, tedarik veya ticari işlemlere taraf değildir.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#101114]">
            2. Dijital Katalog ve WhatsApp Üzerinden Satış Süreci
          </h2>
          <p>
            Bu web sitesi bir çevrim içi ödeme veya otomatik sipariş platformu değildir. Sitede yer
            alan ürün kayıtları bilgilendirme ve talep oluşturma amaçlıdır. Satın alma, fiyat
            mutabakatı, stok teyidi, faturalandırma, kargo ve teslimat koşulları müşteri ile ANL
            Otomotiv arasında WhatsApp veya doğrudan iletişim kanalları üzerinden gerçekleştirilen
            görüşme neticesinde netleştirilir.
          </p>
          <p>
            WhatsApp veya uzaktan iletişim araçları ile gerçekleştirilen tüketici veya ticari
            satışlarda; 6502 sayılı Tüketicinin Korunması Hakkında Kanun, Mesafeli Sözleşmeler
            Yönetmeliği ve Türk Ticaret Kanunu kapsamındaki ön bilgilendirme, teslimat, iade ve
            garanti koşulları işletmenin fiilî satış sürecine göre alıcıya satış öncesinde yazılı
            olarak bildirilir.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#101114]">
            3. Marka İsimleri ve Temsilî Görseller
          </h2>
          <p>
            Web sitesinde yer alan araç marka ve model isimleri yalnızca yedek parça uyumluluğunu ve
            hizmet verilen araç gruplarını ifade etmek amacıyla kullanılmaktadır. İlgili marka
            hakları kendi sahiplerine aittir. Temsilî olarak belirtilen kategori veya katalog
            görselleri gerçek ürün fotoğrafı, stok veya kesin uyumluluk taahhüdü niteliği taşımaz;
            kesin parça teyidi görüşme sırasında yapılır.
          </p>
        </section>
      </article>
    </div>
  );
}
