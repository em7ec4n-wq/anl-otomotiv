import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";

export const metadata: Metadata = {
  title: "KVKK Aydınlatma Metni",
  description: "ANL Otomotiv 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında aydınlatma metni.",
};

export default function KvkkPage() {
  return (
    <div className="bg-white pb-16">
      <div className="border-b border-[#E4E4E7] bg-[#F5F5F5]/75 py-8">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "KVKK Aydınlatma Metni" }]} />
          <h1 className="font-display text-3xl font-extrabold text-[#101114] sm:text-4xl">
            KVKK Aydınlatma Metni
          </h1>
        </div>
      </div>

      <article className="mx-auto max-w-4xl space-y-5 px-4 pt-8 text-sm leading-relaxed text-zinc-700 sm:px-6 lg:px-8">
        <p>
          6698 sayılı Kişisel Verilerin Korunması Kanunu (&ldquo;KVKK&rdquo;) uyarınca, ANL Otomotiv
          tarafından sunulan ağır vasıta yedek parça dijital kataloğu ve WhatsApp iletişim kanalları
          aracılığıyla tarafımıza iletilen kişisel veriler, ilgili mevzuata uygun şekilde
          işlenmektedir.
        </p>
        <h2 className="font-display text-xl font-bold text-[#101114]">
          1. İşlenen Veriler ve İşleme Amaçları
        </h2>
        <p>
          Web sitemiz üzerinden online ödeme, sepet veya zorunlu üyelik işlemi yapılmamaktadır.
          Kullanıcıların kendi iradesiyle WhatsApp üzerinden veya Parça Talebi formu aracılığıyla
          ilettiği araç bilgileri, parça talepleri ve iletişim bilgileri; yalnızca parça uyumluluk
          kontrolü, fiyat ve stok bilgilendirmesi ile müşteri iletişiminin yürütülmesi amacıyla
          kullanılır.
        </p>
        <h2 className="font-display text-xl font-bold text-[#101114]">
          2. Verilerin Aktarılması ve Saklanması
        </h2>
        <p>
          Kişisel verileriniz yasal yükümlülükler dışında üçüncü kişilerle paylaşılmaz. WhatsApp
          uygulaması üzerinden gerçekleştirilen yazışmalar, ilgili mesajlaşma platformunun kendi
          gizlilik ve veri işleme koşullarına tabidir.
        </p>
        <h2 className="font-display text-xl font-bold text-[#101114]">
          3. İlgili Kişinin Hakları
        </h2>
        <p>
          KVKK&apos;nın 11. maddesi kapsamında kişisel verilerinizin işlenip işlenmediğini öğrenme,
          düzeltilmesini veya silinmesini talep etme haklarına sahipsiniz. Taleplerinizi ANL
          Otomotiv iletişim kanalları üzerinden iletebilirsiniz.
        </p>
      </article>
    </div>
  );
}
