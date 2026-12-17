"use client";

import Link from "next/link";
import { ArrowRight, Building2, Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function ContactClient() {
  const { db, openWhatsApp } = useSiteData();
  const c = db.contact;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Contact Details Card */}
        <div className="space-y-4 rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="font-display text-2xl font-extrabold text-[#101114]">
            Firma İletişim Bilgileri
          </h2>

          <div className="divide-y divide-[#F5F5F5] text-sm">
            <div className="flex items-start gap-3 py-3.5">
              <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#E50914]" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Ticari Unvan
                </p>
                <p className="mt-0.5 font-semibold text-[#101114]">
                  {c.tradeName || "ANL Otomotiv"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 py-3.5">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#E50914]" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Telefon</p>
                <p className="mt-0.5 font-semibold text-[#101114]">
                  {c.phone ? (
                    <a href={`tel:${c.phone.replace(/\s+/g, "")}`} className="hover:text-[#E50914]">
                      {c.phone}
                    </a>
                  ) : (
                    <span className="font-normal text-zinc-500">
                      Müşteri onayı sonrası eklenecektir.
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 py-3.5">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#E50914]" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">E-Posta</p>
                <p className="mt-0.5 font-semibold text-[#101114]">
                  {c.email ? (
                    <a href={`mailto:${c.email}`} className="hover:text-[#E50914]">
                      {c.email}
                    </a>
                  ) : (
                    <span className="font-normal text-zinc-500">
                      Müşteri onayı sonrası eklenecektir.
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 py-3.5">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E50914]" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Adres</p>
                <p className="mt-0.5 font-semibold text-[#101114]">
                  {c.address || (
                    <span className="font-normal text-zinc-500">
                      Müşteri onayı sonrası eklenecektir.
                    </span>
                  )}
                </p>
              </div>
            </div>

            {c.workingHours && (
              <div className="flex items-start gap-3 py-3.5">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#E50914]" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    Çalışma Saatleri
                  </p>
                  <p className="mt-0.5 font-semibold text-[#101114]">{c.workingHours}</p>
                </div>
              </div>
            )}

            {c.sahibindenStoreUrl && (
              <div className="pt-4">
                <a
                  href={c.sahibindenStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-[#F5F5F5] px-4 py-2.5 text-xs font-bold text-[#101114] transition hover:border-[#E50914] hover:text-[#E50914]"
                >
                  Sahibinden Mağazamızı Görüntüle
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Direct WhatsApp & Part Request Box */}
        <div className="flex flex-col justify-between rounded-2xl bg-[#101114] p-6 text-white shadow-lg lg:col-span-5">
          <div>
            <span className="inline-block rounded-full bg-[#E50914] px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
              Doğrudan İletişim
            </span>
            <h2 className="font-display mt-3 text-3xl font-extrabold leading-tight">
              WhatsApp Üzerinden <span className="text-[#25D366]">Hızlı Bilgi Alın</span>
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
              İhtiyaç duyduğunuz ağır vasıta yedek parçası için araç marka, model veya OEM bilgisini
              WhatsApp üzerinden bize iletebilirsiniz.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => openWhatsApp()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#1ebe5d]"
            >
              <WhatsAppIcon className="h-5 w-5" />
              WhatsApp&apos;tan Yaz
            </button>

            <Link
              href="/parca-talebi"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/15"
            >
              Parça Talep Formunu Doldur
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
