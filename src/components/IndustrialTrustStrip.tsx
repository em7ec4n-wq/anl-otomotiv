import { Barcode, Layers, MessageCircle, Truck } from "lucide-react";

const PILLARS = [
  {
    icon: Truck,
    title: "Marka & Model Odaklı",
    desc: "Tır, kamyon ve çekici serilerine göre düzenli ağır vasıta parça grupları.",
  },
  {
    icon: Barcode,
    title: "OEM & Şasi Desteği",
    desc: "Doğru parça eşleştirmesi için OEM numarası veya şasi bilgisiyle kontrol.",
  },
  {
    icon: Layers,
    title: "12 Temel Parça Grubu",
    desc: "Fren, filtre, debriyaj, süspansiyon, motor ve kabin-elektrik çözümleri.",
  },
  {
    icon: MessageCircle,
    title: "Doğrudan WhatsApp İletişimi",
    desc: "Sepet veya uzun formlar olmadan doğrudan fiyat ve stok bilgisi alın.",
  },
];

export function IndustrialTrustStrip() {
  return (
    <section aria-label="Hizmet yaklaşımımız" className="pt-8 pb-2 sm:pt-10">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#101114] via-[#191b22] to-[#101114] p-4 shadow-[0_14px_34px_rgba(16,17,20,0.16)] sm:p-6">
          {/* Subtle red radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 left-1/2 h-40 w-96 -translate-x-1/2 rounded-full bg-[#E50914]/20 blur-3xl"
          />
          <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xs transition hover:border-[#E50914]/50 hover:bg-white/[0.07]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#E50914] to-[#B80000] text-white shadow-sm">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold tracking-wide text-white">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-300">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
