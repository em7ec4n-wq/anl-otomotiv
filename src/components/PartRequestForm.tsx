"use client";

import { useMemo, useState } from "react";
import { AlertCircle } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { buildPartRequestWhatsAppMessage } from "@/lib/whatsapp";

export function PartRequestForm() {
  const { db, openWhatsApp } = useSiteData();
  const [brandId, setBrandId] = useState("");
  const [customBrand, setCustomBrand] = useState("");
  const [modelId, setModelId] = useState("");
  const [customModel, setCustomModel] = useState("");
  const [modelYear, setModelYear] = useState("");
  const [oemNumber, setOemNumber] = useState("");
  const [partName, setPartName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const brands = useMemo(
    () => db.brands.filter((b) => b.status === "published").sort((a, b) => a.order - b.order),
    [db.brands]
  );

  const models = useMemo(() => {
    if (!brandId || brandId === "other") return [];
    return db.models.filter((m) => m.status === "published" && m.brandId === brandId);
  }, [db.models, brandId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const resolvedBrand =
      brandId === "other"
        ? customBrand.trim()
        : brands.find((b) => b.id === brandId)?.name ?? "";

    const resolvedModel =
      modelId === "other" || brandId === "other"
        ? customModel.trim()
        : models.find((m) => m.id === modelId)?.name ?? "";

    if (!resolvedBrand) {
      setError("Lütfen araç markasını seçin veya yazın.");
      return;
    }
    if (!partName.trim()) {
      setError("Lütfen aradığınız parçanın adını yazın.");
      return;
    }

    const msg = buildPartRequestWhatsAppMessage({
      brandName: resolvedBrand,
      modelName: resolvedModel || undefined,
      modelYear: modelYear.trim() || undefined,
      oemNumber: oemNumber.trim() || undefined,
      partName: partName.trim(),
      quantity: quantity.trim() || "1",
      notes: notes.trim() || undefined,
    });

    openWhatsApp(msg);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="req-brand" className="mb-1.5 block text-xs font-bold text-zinc-700">
            Araç Markası <span className="text-[#E50914]">*</span>
          </label>
          <select
            id="req-brand"
            value={brandId}
            onChange={(e) => {
              setBrandId(e.target.value);
              setModelId("");
              setError(null);
            }}
            className="h-11 w-full rounded-xl border border-[#E4E4E7] bg-white px-3.5 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
          >
            <option value="">Marka Seçin</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
            <option value="other">Diğer Marka</option>
          </select>
          {brandId === "other" && (
            <input
              type="text"
              value={customBrand}
              onChange={(e) => setCustomBrand(e.target.value)}
              placeholder="Araç markasını yazın..."
              className="mt-2 h-11 w-full rounded-xl border border-[#E4E4E7] px-3.5 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
            />
          )}
        </div>

        <div>
          <label htmlFor="req-model" className="mb-1.5 block text-xs font-bold text-zinc-700">
            Araç Modeli
          </label>
          {brandId && brandId !== "other" ? (
            <>
              <select
                id="req-model"
                value={modelId}
                onChange={(e) => setModelId(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E4E4E7] bg-white px-3.5 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
              >
                <option value="">Model Seçin</option>
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
                <option value="other">Diğer Model</option>
              </select>
              {modelId === "other" && (
                <input
                  type="text"
                  value={customModel}
                  onChange={(e) => setCustomModel(e.target.value)}
                  placeholder="Araç modelini yazın..."
                  className="mt-2 h-11 w-full rounded-xl border border-[#E4E4E7] px-3.5 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
                />
              )}
            </>
          ) : (
            <input
              id="req-model"
              type="text"
              value={customModel}
              onChange={(e) => setCustomModel(e.target.value)}
              placeholder="Örn: F-MAX, Actros MP4, FH..."
              className="h-11 w-full rounded-xl border border-[#E4E4E7] px-3.5 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
            />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="req-year" className="mb-1.5 block text-xs font-bold text-zinc-700">
            Model Yılı <span className="font-normal text-zinc-400">(İsteğe bağlı)</span>
          </label>
          <input
            id="req-year"
            type="text"
            value={modelYear}
            onChange={(e) => setModelYear(e.target.value)}
            placeholder="Örn: 2021"
            className="h-11 w-full rounded-xl border border-[#E4E4E7] px-3.5 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="req-oem" className="mb-1.5 block text-xs font-bold text-zinc-700">
            OEM Numarası <span className="font-normal text-zinc-400">(İsteğe bağlı)</span>
          </label>
          <input
            id="req-oem"
            type="text"
            value={oemNumber}
            onChange={(e) => setOemNumber(e.target.value)}
            placeholder="Varsa parça üzerindeki OEM numarası"
            className="h-11 w-full rounded-xl border border-[#E4E4E7] px-3.5 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="sm:col-span-3">
          <label htmlFor="req-part" className="mb-1.5 block text-xs font-bold text-zinc-700">
            Aranan Parçanın Adı <span className="text-[#E50914]">*</span>
          </label>
          <input
            id="req-part"
            type="text"
            value={partName}
            onChange={(e) => {
              setPartName(e.target.value);
              setError(null);
            }}
            placeholder="Örn: Ön fren balatası takımı, hava kurutucu filtre..."
            className="h-11 w-full rounded-xl border border-[#E4E4E7] px-3.5 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="req-qty" className="mb-1.5 block text-xs font-bold text-zinc-700">
            Adet
          </label>
          <input
            id="req-qty"
            type="number"
            min={1}
            max={999}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#E4E4E7] px-3.5 text-sm font-semibold text-[#101114] focus:border-[#E50914] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="req-notes" className="mb-1.5 block text-xs font-bold text-zinc-700">
          Ek Açıklama <span className="font-normal text-zinc-400">(İsteğe bağlı)</span>
        </label>
        <textarea
          id="req-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Varsa şasi numarası, sağ/sol yön bilgisi veya diğer detayları yazabilirsiniz..."
          className="w-full rounded-xl border border-[#E4E4E7] p-3.5 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-[#B80000]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-zinc-500">
          Bu form sipariş veya ödeme oluşturmaz; talebinizi doğrudan WhatsApp mesajına dönüştürür.
        </p>
        <button
          type="submit"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#1ebe5d]"
        >
          <WhatsAppIcon className="h-5 w-5" />
          Talebimi WhatsApp&apos;tan Gönder
        </button>
      </div>
    </form>
  );
}
