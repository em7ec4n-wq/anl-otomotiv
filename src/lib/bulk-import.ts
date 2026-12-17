import * as XLSX from "xlsx";
import type { Brand, Category, Product, VehicleModel } from "./types";
import { slugifyTr } from "./db";

export interface BulkImportResult {
  products: Product[];
  skipped: number;
  errors: string[];
}

export function downloadProductTemplateCsv() {
  const headers = [
    "urun_adi",
    "marka",
    "model",
    "kategori",
    "oem_numarasi",
    "urun_kodu",
    "aciklama",
    "fiyat",
    "stok",
    "durum",
    "uyumluluk_dogrulandi",
    "sahibinden_link",
    "gorsel_url",
    "yayin_durumu",
  ];
  const sampleRow = [
    "Örnek Fren Diski (Kendi verinizle değiştirin)",
    "Ford Trucks",
    "F-MAX",
    "Fren Sistemi",
    "",
    "",
    "Ürün teknik açıklaması buraya yazılır.",
    "",
    "",
    "",
    "hayir",
    "",
    "/images/anl/05-urun-ornekleri/fren-balatasi-takimi.webp",
    "taslak",
  ];
  const csv = [headers.join(","), sampleRow.map((v) => `"${v.replace(/"/g, '""')}"`).join(",")].join(
    "\n"
  );
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "anl-otomotiv-urun-sablonu.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export async function parseBulkProductsFile(
  file: File,
  brands: Brand[],
  models: VehicleModel[],
  categories: Category[]
): Promise<BulkImportResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    return { products: [], skipped: 0, errors: ["Dosyada geçerli çalışma sayfası bulunamadı."] };
  }
  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });

  const now = new Date().toISOString();
  const created: Product[] = [];
  const errors: string[] = [];
  let skipped = 0;

  rows.forEach((rawRow, idx) => {
    const row: Record<string, string> = {};
    Object.entries(rawRow).forEach(([k, v]) => {
      row[slugifyTr(k).replace(/-/g, "_")] = String(v ?? "").trim();
    });

    const name = row.urun_adi || row.urun || row.name || row.ad || "";
    if (!name) {
      skipped++;
      errors.push(`Satır ${idx + 2}: Ürün adı boş olduğu için atlandı.`);
      return;
    }

    const brandText = (row.marka || row.brand || "").toLowerCase();
    const matchedBrand = brands.find(
      (b) => b.name.toLowerCase() === brandText || b.slug.toLowerCase() === brandText
    );

    const categoryText = (row.kategori || row.category || "").toLowerCase();
    const matchedCategory = categories.find(
      (c) => c.name.toLowerCase() === categoryText || c.slug.toLowerCase() === categoryText
    );

    const modelText = (row.model || row.modeller || "").toLowerCase();
    const matchedModelIds = modelText
      ? modelText
          .split(/[,;|]/)
          .map((part) => part.trim())
          .map(
            (part) =>
              models.find(
                (m) =>
                  (!matchedBrand || m.brandId === matchedBrand.id) &&
                  (m.name.toLowerCase() === part || m.slug.toLowerCase() === part)
              )?.id
          )
          .filter((id): id is string => Boolean(id))
      : [];

    const compatRaw = (row.uyumluluk_dogrulandi || row.uyumlu || "").toLowerCase();
    const compatibilityVerified = ["evet", "true", "1", "yes", "dogrulandi"].includes(compatRaw);

    const statusRaw = (row.yayin_durumu || row.status || "").toLowerCase();
    const status =
      statusRaw === "taslak" || statusRaw === "draft" ? "draft" : ("published" as const);

    const imageUrl =
      row.gorsel_url || row.gorsel || row.image || "/images/anl/05-urun-ornekleri/fren-balatasi-takimi.webp";

    const id = `prod-imp-${Date.now()}-${idx}`;
    const slug = `${slugifyTr(name) || "urun"}-${Math.random().toString(36).slice(2, 6)}`;

    created.push({
      id,
      name,
      slug,
      images: [imageUrl],
      brandId: matchedBrand?.id ?? "",
      modelIds: matchedModelIds,
      categoryId: matchedCategory?.id ?? "",
      oemNumber: row.oem_numarasi || row.oem || "",
      productCode: row.urun_kodu || row.kod || "",
      description: row.aciklama || row.description || "",
      price: row.fiyat || row.price || "",
      stockStatus: row.stok || row.stok_bilgisi || "",
      condition: row.durum || row.urun_durumu || "",
      compatibilityVerified,
      isRepresentativeImage: false,
      sahibindenUrl: row.sahibinden_link || row.sahibinden || "",
      status,
      createdAt: now,
      updatedAt: now,
    });
  });

  return { products: created, skipped, errors };
}
