import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";

export const metadata: Metadata = {
  title: "Çerez Politikası",
  description: "ANL Otomotiv web sitesi çerez (cookie) kullanım politikası.",
};

export default function CerezPolitikasiPage() {
  return (
    <div className="bg-white pb-16">
      <div className="border-b border-[#E4E4E7] bg-[#F5F5F5]/75 py-8">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Çerez Politikası" }]} />
          <h1 className="font-display text-3xl font-extrabold text-[#101114] sm:text-4xl">
            Çerez Politikası
          </h1>
        </div>
      </div>

      <article className="mx-auto max-w-4xl space-y-5 px-4 pt-8 text-sm leading-relaxed text-zinc-700 sm:px-6 lg:px-8">
        <p>
          ANL Otomotiv web sitesinde, sitenin temel işlevlerinin doğru çalışması ve kullanıcı
          deneyiminin iyileştirilmesi amacıyla yalnızca zorunlu teknik tarayıcı depolama ve oturum
          bilgileri kullanılmaktadır.
        </p>
        <h2 className="font-display text-xl font-bold text-[#101114]">
          Kullanılan Depolama Türleri
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Oturum Bilgisi (sessionStorage):</strong> İlk giriş açılış animasyonunun aynı
            tarayıcı oturumunda yalnızca bir kez gösterilmesi için kullanılır.
          </li>
          <li>
            <strong>Teknik Tercihler:</strong> Yönetim paneli ve katalog görüntüleme ayarlarının
            sorunsuz çalışması için gerekli teknik kayıtları içerir.
          </li>
        </ul>
        <p>
          Tarayıcı ayarlarınız üzerinden çerezleri ve site verilerini dilediğiniz zaman
          temizleyebilir veya engelleyebilirsiniz.
        </p>
      </article>
    </div>
  );
}
