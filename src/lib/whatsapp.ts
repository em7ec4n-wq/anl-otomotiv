export interface ProductWhatsAppPayload {
  productName?: string;
  productCode?: string;
  oemNumber?: string;
  brandName?: string;
  modelName?: string;
  quantity?: number | string;
  productUrl?: string;
}

export interface PartRequestWhatsAppPayload {
  brandName?: string;
  modelName?: string;
  modelYear?: string;
  oemNumber?: string;
  partName?: string;
  quantity?: number | string;
  notes?: string;
}

export function sanitizeWhatsAppNumber(raw: string): string {
  return (raw || "").replace(/\D/g, "");
}

export function buildProductWhatsAppMessage(payload: ProductWhatsAppPayload): string {
  const lines: string[] = [
    "Merhaba ANL Otomotiv,",
    "",
    "Web sitenizde bulunan aşağıdaki ürün hakkında bilgi almak istiyorum.",
    "",
  ];

  if (payload.productName?.trim()) {
    lines.push(`Ürün: ${payload.productName.trim()}`);
  }
  if (payload.productCode?.trim()) {
    lines.push(`Ürün Kodu: ${payload.productCode.trim()}`);
  }
  if (payload.oemNumber?.trim()) {
    lines.push(`OEM Numarası: ${payload.oemNumber.trim()}`);
  }
  if (payload.brandName?.trim()) {
    lines.push(`Araç Markası: ${payload.brandName.trim()}`);
  }
  if (payload.modelName?.trim()) {
    lines.push(`Araç Modeli: ${payload.modelName.trim()}`);
  }
  if (payload.quantity !== undefined && String(payload.quantity).trim() !== "") {
    lines.push(`Adet: ${String(payload.quantity).trim()}`);
  }
  if (payload.productUrl?.trim()) {
    lines.push(`Ürün Bağlantısı: ${payload.productUrl.trim()}`);
  }

  lines.push("", "Fiyat ve stok bilgisi paylaşabilir misiniz?");
  return lines.join("\n");
}

export function buildPartRequestWhatsAppMessage(payload: PartRequestWhatsAppPayload): string {
  const lines: string[] = [
    "Merhaba ANL Otomotiv,",
    "",
    "Aşağıdaki ağır vasıta yedek parça talebim hakkında bilgi almak istiyorum.",
    "",
  ];

  if (payload.brandName?.trim()) {
    lines.push(`Araç Markası: ${payload.brandName.trim()}`);
  }
  if (payload.modelName?.trim()) {
    lines.push(`Araç Modeli: ${payload.modelName.trim()}`);
  }
  if (payload.modelYear?.trim()) {
    lines.push(`Model Yılı: ${payload.modelYear.trim()}`);
  }
  if (payload.oemNumber?.trim()) {
    lines.push(`OEM Numarası: ${payload.oemNumber.trim()}`);
  }
  if (payload.partName?.trim()) {
    lines.push(`Aranan Parça: ${payload.partName.trim()}`);
  }
  if (payload.quantity !== undefined && String(payload.quantity).trim() !== "") {
    lines.push(`Adet: ${String(payload.quantity).trim()}`);
  }
  if (payload.notes?.trim()) {
    lines.push(`Ek Açıklama: ${payload.notes.trim()}`);
  }

  lines.push("", "Fiyat ve stok bilgisi paylaşabilir misiniz?");
  return lines.join("\n");
}

export function buildWhatsAppUrl(rawNumber: string, message: string): string | null {
  const digits = sanitizeWhatsAppNumber(rawNumber);
  if (!digits || digits.length < 10) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
