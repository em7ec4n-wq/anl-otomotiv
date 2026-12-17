"use client";

import Link from "next/link";
import { ArrowRight, Camera, FileText, Hash, ShieldCheck, Truck } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

const SEGMENTS = [
  {
    title: "Uzun Yol Çekicileri (Tır)",
    desc: "Uluslararası ve şehirler arası nakliye filolarında kullanılan çekici grupları için motor, fren, süspansiyon ve kabin parçaları.",
    tags: ["Ford F-MAX", "Actros", "Volvo FH", "Scania R/S", "DAF XF"],
  },
  {
    title: "Ağır Kamyon & Dağıtım",
    desc: "Yük taşımacılığı ve bölgesel dağıtım araçlarına yönelik filtre, debriyaj, şanzıman ve aydınlatma grupları.",
    tags: ["MAN TGS/TGM", "Axor / Atego", "Renault T/D", "Iveco Eurocargo"],
  },
  {
    title: "Şantiye & Damperli Araçlar",
    desc: "Zorlu saha koşullarında çalışan damperli, mikser ve inşaat serisi araçlar için dayanıklı aks, fren ve kaporta çözümleri.",
    tags: ["Cargo Serisi", "Arocs", "Volvo FMX", "Iveco Trakker", "Renault K"],
  },
];

const TIPS = [
  {
    icon: Hash,
    title: "Şasi veya OEM Numarası Paylaşın",
    desc: "Aracınızın ruhsatındaki şasi numarasını ya da eski parça üzerindeki OEM kodunu iletmek uyumluluk kontrolünü hızlandırır.",
  },
  {
    icon: Camera,
    title: "Gerekirse Parçanın Fotoğrafını Çekin",
    desc: "Kodu okunmayan parçalar için net bir fotoğrafı WhatsApp üzerinden göndererek doğru parça teyidi alabilirsiniz.",
  },
  {
    icon: FileText,
    title: "Adet ve Yön Bilgisini Belirtin",
    desc: "Sağ/sol yön veya ön/arka aks bilgisini eklediğinizde fiyat ve stok dönüşü çok daha net yapılır.",
  },
];

export function HeavyDutyGuideSection() {
  const { openWhatsApp } = useSiteData();

  return (
    <section
      aria-label="Araç Segmentleri ve Doğru Parça Rehberi"
      className="relative overflow-hidden bg-gradient-to-br from-[#101114] via-[#171920] to-[#101114] py-14 text-white sm:py-18"
    >
      {/* Decorative Gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#E50914]/20 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-[#E50914]/15 blur-[100px]"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Vehicle Segments */}
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#ff4d57]">
              <Truck className="h-3.5 w-3.5" />
              Araç Grupları
            </span>
            <h2 className="font-display mt-2.5 text-[30px] leading-tight font-extrabold tracking-tight text-white sm:text-[38px]">
              Her Ağır Vasıta Segmenti İçin{" "}
              <span className="text-[#E50914]">Planlı Yedek Parça Desteği</span>
            </h2>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-zinc-300 sm:text-sm">
              Çekici, kamyon ve şantiye araçlarında doğru parçayı seçmek zaman kazandırır. Araç
              grubunuza göre ilgili parça çözümlerini kolayca sorgulayabilirsiniz.
            </p>

            <div className="mt-6 space-y-3.5">
              {SEGMENTS.map((seg) => (
                <div
                  key={seg.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xs transition hover:border-[#E50914]/50 hover:bg-white/[0.07]"
                >
                  <h3 className="font-display text-lg font-bold text-white">{seg.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-300">{seg.desc}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {seg.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-white/10 bg-black/35 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-200"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: OEM / Chassis Verification Guide */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.08] to-white/[0.03] p-5 shadow-2xl backdrop-blur-md sm:p-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#E50914]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#ff5c66]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Doğru Parça Teyidi
              </div>

              <h3 className="font-display mt-3 text-2xl leading-tight font-extrabold text-white sm:text-[28px]">
                Parça Sorgularken Nelere Dikkat Etmelisiniz?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                Aynı marka ve modelde farklı yıl veya aks seçenekleri bulunabilir. En doğru parça
                teyidi için aşağıdaki 3 adımı kullanabilirsiniz:
              </p>

              <div className="mt-5 space-y-3.5">
                {TIPS.map((tip) => {
                  const Icon = tip.icon;
                  return (
                    <div
                      key={tip.title}
                      className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-black/30 p-3.5"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#E50914] to-[#B80000] text-white">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">{tip.title}</h4>
                        <p className="mt-0.5 text-xs leading-relaxed text-zinc-300">{tip.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <Link
                  href="/parca-talebi"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E50914] to-[#B80000] px-4 py-3 text-xs font-bold text-white shadow-lg transition hover:brightness-110 sm:text-sm"
                >
                  Parça Talebi Oluştur
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => openWhatsApp()}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#25D366] to-[#1ab857] px-4 py-3 text-xs font-bold text-white shadow-lg transition hover:brightness-110 sm:text-sm"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  WhatsApp&apos;tan Sor
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
