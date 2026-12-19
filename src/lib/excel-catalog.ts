import rawCatalog from "@/data/excel-catalog.json";
import type { CatalogProduct, CatalogQueryResponse } from "./catalog-types";
import type { SiteDatabase } from "./types";

interface RawExcelRow {
  c: string; // productCode
  s: string; // slug
  n: string; // name
  o: string[]; // oemNumbers
  m: string[]; // models
  b: string; // primary brandId ("universal" if universal)
  bs?: string[]; // multi-brand IDs when > 1
  k: string; // categoryId
  p: number | null; // numeric USD list price
}

interface IndexedExcelRow extends RawExcelRow {
  brandIds: string[];
  searchNorm: string;
  codeCompact: string;
  oemCompact: string[];
  modelsLower: string[];
}

const BRAND_LABEL_FALLBACK: Record<string, string> = {
  "brand-iveco": "Iveco",
  "brand-ford-trucks": "Ford Trucks",
  "brand-man": "MAN",
  "brand-daf": "DAF",
  "brand-mercedes-benz": "Mercedes-Benz",
  "brand-scania": "Scania",
  "brand-volvo": "Volvo Trucks",
  "brand-renault-trucks": "Renault Trucks",
  universal: "Universal",
};

const CATEGORY_IMAGE_MAP: Record<string, string> = {
  "cat-fren": "/images/anl/04-kategoriler/fren-sistemi.webp",
  "cat-filtre": "/images/anl/04-kategoriler/filtre-grubu.webp",
  "cat-debriyaj": "/images/anl/04-kategoriler/debriyaj-sistemi.webp",
  "cat-suspansiyon": "/images/anl/04-kategoriler/suspansiyon.webp",
  "cat-motor": "/images/anl/04-kategoriler/motor-parcalari.webp",
  "cat-kabin-elektrik": "/images/anl/04-kategoriler/kabin-elektrik.webp",
  "cat-kaporta": "/images/anl/04-kategoriler/kaporta-parcalari.webp",
  "cat-sanziman": "/images/anl/04-kategoriler/sanziman-parcalari.webp",
  "cat-aydinlatma": "/images/anl/04-kategoriler/aydinlatma.webp",
  "cat-sogutma": "/images/anl/04-kategoriler/sogutma-sistemi.webp",
  "cat-ayna-aksesuar": "/images/anl/04-kategoriler/ayna-aksesuar.webp",
  "cat-yakit": "/images/anl/04-kategoriler/yakit-sistemi.webp",
};

function normalizeSearch(input: string): string {
  return input
    .toLocaleLowerCase("tr-TR")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/\s+/g, " ")
    .trim();
}

function compactCode(input: string): string {
  return normalizeSearch(input).replace(/[^a-z0-9]/g, "");
}

function formatUsdPrice(price: number | null): string {
  if (price === null || !Number.isFinite(price) || price <= 0) return "";
  return `${price.toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} USD`;
}

let cachedRows: IndexedExcelRow[] | null = null;
let cachedBySlug: Map<string, IndexedExcelRow> | null = null;
let cachedBrandCounts: Record<string, number> | null = null;
let cachedCategoryCounts: Record<string, number> | null = null;
let cachedBrandModels: Map<string, string[]> | null = null;

function ensureIndex() {
  if (cachedRows && cachedBySlug && cachedBrandCounts && cachedCategoryCounts && cachedBrandModels) {
    return {
      rows: cachedRows,
      bySlug: cachedBySlug,
      brandCounts: cachedBrandCounts,
      categoryCounts: cachedCategoryCounts,
      brandModels: cachedBrandModels,
    };
  }

  const rows: IndexedExcelRow[] = [];
  const bySlug = new Map<string, IndexedExcelRow>();
  const brandCounts: Record<string, number> = {};
  const categoryCounts: Record<string, number> = {};
  const brandModelCounts = new Map<string, Map<string, number>>();

  for (const r of rawCatalog as RawExcelRow[]) {
    const brandIds = r.bs && r.bs.length > 0 ? r.bs : [r.b];
    const brandLabels = brandIds.map((id) => BRAND_LABEL_FALLBACK[id] ?? id).join(" ");
    const searchNorm = normalizeSearch(
      `${r.c} ${r.n} ${r.o.join(" ")} ${r.m.join(" ")} ${brandLabels}`
    );
    const indexed: IndexedExcelRow = {
      ...r,
      brandIds,
      searchNorm,
      codeCompact: compactCode(r.c),
      oemCompact: r.o.map(compactCode).filter(Boolean),
      modelsLower: r.m.map((m) => normalizeSearch(m)),
    };
    rows.push(indexed);
    bySlug.set(r.s, indexed);

    for (const bid of brandIds) {
      brandCounts[bid] = (brandCounts[bid] || 0) + 1;
      let mMap = brandModelCounts.get(bid);
      if (!mMap) {
        mMap = new Map<string, number>();
        brandModelCounts.set(bid, mMap);
      }
      for (const m of r.m) {
        const cleanM = m.trim();
        if (!cleanM || cleanM.toUpperCase() === "UNIVERSAL") continue;
        mMap.set(cleanM, (mMap.get(cleanM) || 0) + 1);
      }
    }
    categoryCounts[r.k] = (categoryCounts[r.k] || 0) + 1;
  }

  const brandModels = new Map<string, string[]>();
  for (const [bid, mMap] of brandModelCounts.entries()) {
    const sorted = Array.from(mMap.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "tr"))
      .map(([name]) => name);
    brandModels.set(bid, sorted);
  }

  cachedRows = rows;
  cachedBySlug = bySlug;
  cachedBrandCounts = brandCounts;
  cachedCategoryCounts = categoryCounts;
  cachedBrandModels = brandModels;

  return { rows, bySlug, brandCounts, categoryCounts, brandModels };
}

function resolveBrandNames(brandIds: string[], db: SiteDatabase): string {
  const names = brandIds.map((id) => {
    if (id === "universal") return "Universal";
    return db.brands.find((b) => b.id === id)?.name ?? BRAND_LABEL_FALLBACK[id] ?? id;
  });
  return Array.from(new Set(names)).join(" / ");
}

function resolveCategoryImage(categoryId: string, db: SiteDatabase): string {
  return (
    db.categories.find((c) => c.id === categoryId)?.image ||
    CATEGORY_IMAGE_MAP[categoryId] ||
    "/images/anl/04-kategoriler/kaporta-parcalari.webp"
  );
}

function toCatalogProductFromExcel(row: IndexedExcelRow, db: SiteDatabase): CatalogProduct {
  const brandName = resolveBrandNames(row.brandIds, db);
  const categoryName = db.categories.find((c) => c.id === row.k)?.name ?? "Yedek Parça";
  const image = resolveCategoryImage(row.k, db);
  const oemJoined = row.o.join(", ");
  const descParts = [
    `${row.n}.`,
    `Ürün kodu: ${row.c}.`,
    brandName ? `Araç grubu: ${brandName}.` : "",
    row.m.length > 0 ? `Listelenen modeller: ${row.m.join(", ")}.` : "",
    row.o.length > 0 ? `Referans / OEM numaraları: ${oemJoined}.` : "",
    "Güncel stok durumu, araç şasi uyumluluğu ve net fiyat teyidi için WhatsApp üzerinden bizimle iletişime geçebilirsiniz.",
  ].filter(Boolean);

  return {
    id: `xl-${row.c}`,
    source: "excel",
    name: row.n,
    slug: row.s,
    images: [image],
    brandId: row.b,
    brandIds: row.brandIds,
    brandName,
    modelIds: [],
    models: row.m,
    categoryId: row.k,
    categoryName,
    oemNumber: oemJoined,
    oemNumbers: row.o,
    productCode: row.c,
    description: descParts.join(" "),
    technicalNotes:
      "Bu kayıt firma fiyat listesinden aktarılmıştır. Görsel temsilî kategori görselidir. Sipariş öncesinde OEM numarası ve şasi bilgisiyle WhatsApp üzerinden teyit almanızı öneririz.",
    price: formatUsdPrice(row.p),
    stockStatus: "",
    condition: "",
    compatibilityVerified: false,
    isRepresentativeImage: true,
    sahibindenUrl: "",
    status: "published",
    createdAt: "2026-12-19T00:00:00.000Z",
    updatedAt: "2026-12-19T00:00:00.000Z",
  };
}

function toCatalogProductFromCms(p: SiteDatabase["products"][number], db: SiteDatabase): CatalogProduct {
  const brandName =
    db.brands.find((b) => b.id === p.brandId)?.name ?? BRAND_LABEL_FALLBACK[p.brandId] ?? "";
  const categoryName = db.categories.find((c) => c.id === p.categoryId)?.name ?? "";
  const models = p.modelIds
    .map((id) => db.models.find((m) => m.id === id)?.name)
    .filter((m): m is string => Boolean(m));
  const oemNumbers = p.oemNumber
    ? p.oemNumber
        .split(/[\r\n,;]+/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return {
    ...p,
    source: "cms",
    brandIds: p.brandId ? [p.brandId] : [],
    brandName,
    categoryName,
    oemNumbers,
    models,
  };
}

export function getExcelCatalogCount(): number {
  return ensureIndex().rows.length;
}

export function getAllExcelSlugs(): string[] {
  return ensureIndex().rows.map((r) => r.s);
}

export function findCatalogProductBySlug(slug: string, db: SiteDatabase): CatalogProduct | null {
  const cmsMatch = db.products.find((p) => p.slug === slug && p.status === "published");
  if (cmsMatch) {
    return toCatalogProductFromCms(cmsMatch, db);
  }
  const xlMatch = ensureIndex().bySlug.get(slug);
  if (xlMatch) {
    return toCatalogProductFromExcel(xlMatch, db);
  }
  return null;
}

export function getRelatedCatalogProducts(
  current: CatalogProduct,
  db: SiteDatabase,
  limit = 4
): CatalogProduct[] {
  const { rows } = ensureIndex();
  const out: CatalogProduct[] = [];
  const seen = new Set<string>([current.slug]);

  for (const p of db.products) {
    if (p.status !== "published" || seen.has(p.slug)) continue;
    if (p.brandId === current.brandId || p.categoryId === current.categoryId) {
      out.push(toCatalogProductFromCms(p, db));
      seen.add(p.slug);
      if (out.length >= limit) return out;
    }
  }

  for (const r of rows) {
    if (seen.has(r.s)) continue;
    if (r.b === current.brandId && r.k === current.categoryId) {
      out.push(toCatalogProductFromExcel(r, db));
      seen.add(r.s);
      if (out.length >= limit) return out;
    }
  }

  for (const r of rows) {
    if (seen.has(r.s)) continue;
    if (r.b === current.brandId) {
      out.push(toCatalogProductFromExcel(r, db));
      seen.add(r.s);
      if (out.length >= limit) return out;
    }
  }

  return out;
}

export interface CatalogQueryParams {
  q?: string;
  oem?: string;
  brand?: string; // brandId or slug or "universal"
  model?: string; // model name or CMS modelId
  category?: string; // categoryId or slug
  condition?: string;
  source?: "all" | "excel" | "cms";
  page?: number;
  limit?: number;
}

export function queryCatalog(db: SiteDatabase, params: CatalogQueryParams): CatalogQueryResponse {
  const { rows, brandCounts, categoryCounts, brandModels } = ensureIndex();

  const limit = Math.min(Math.max(Math.floor(params.limit || 24), 1), 100);
  const requestedPage = Math.max(Math.floor(params.page || 1), 1);

  // Resolve brand filter (accepts brandId, slug, or "universal")
  let resolvedBrandId = "";
  const rawBrand = (params.brand || "").trim();
  if (rawBrand) {
    if (rawBrand === "universal") {
      resolvedBrandId = "universal";
    } else {
      const match = db.brands.find((b) => b.id === rawBrand || b.slug === rawBrand);
      resolvedBrandId = match ? match.id : rawBrand;
    }
  }

  // Resolve category filter (accepts categoryId or slug)
  let resolvedCategoryId = "";
  const rawCategory = (params.category || "").trim();
  if (rawCategory) {
    const match = db.categories.find((c) => c.id === rawCategory || c.slug === rawCategory);
    resolvedCategoryId = match ? match.id : rawCategory;
  }

  // Resolve model filter (CMS modelId or model string)
  const rawModel = (params.model || "").trim();
  const cmsModelMatch = rawModel ? db.models.find((m) => m.id === rawModel || m.slug === rawModel) : undefined;
  const modelSearchNorm = cmsModelMatch ? normalizeSearch(cmsModelMatch.name) : normalizeSearch(rawModel);

  const qNorm = normalizeSearch(params.q || "");
  const qTokens = qNorm ? qNorm.split(" ").filter(Boolean) : [];
  const qCompact = compactCode(params.q || "");

  const oemNorm = normalizeSearch(params.oem || "");
  const oemCompact = compactCode(params.oem || "");
  const condFilter = (params.condition || "").trim().toLowerCase();

  // 1) Filter CMS products (always appear first)
  const sourceMode = params.source || "all";
  const cmsPublished = db.products.filter((p) => p.status === "published");
  const overriddenSlugs = new Set<string>();
  const overriddenCodes = new Set<string>();
  for (const p of cmsPublished) {
    if (p.slug) overriddenSlugs.add(p.slug);
    if (p.productCode) overriddenCodes.add(compactCode(p.productCode));
  }

  const matchedCms: CatalogProduct[] = [];

  if (sourceMode !== "excel") {
    for (const p of cmsPublished) {
      if (resolvedBrandId && p.brandId !== resolvedBrandId) continue;
      if (resolvedCategoryId && p.categoryId !== resolvedCategoryId) continue;
      if (condFilter && (p.condition || "").trim().toLowerCase() !== condFilter) continue;

      const pModels = p.modelIds
        .map((id) => db.models.find((m) => m.id === id)?.name ?? "")
        .filter(Boolean);

      if (rawModel) {
        const idHit = cmsModelMatch ? p.modelIds.includes(cmsModelMatch.id) : p.modelIds.includes(rawModel);
        const nameHit = pModels.some((m) => normalizeSearch(m).includes(modelSearchNorm));
        if (!idHit && !nameHit) continue;
      }

      if (oemNorm) {
        const pCodeC = compactCode(p.productCode);
        const pOemC = compactCode(p.oemNumber);
        const oemHit =
          normalizeSearch(p.oemNumber).includes(oemNorm) ||
          normalizeSearch(p.productCode).includes(oemNorm) ||
          (oemCompact.length >= 2 && (pCodeC.includes(oemCompact) || pOemC.includes(oemCompact)));
        if (!oemHit) continue;
      }

      if (qNorm) {
        const bName = db.brands.find((b) => b.id === p.brandId)?.name ?? "";
        const cName = db.categories.find((c) => c.id === p.categoryId)?.name ?? "";
        const hay = normalizeSearch(`${p.name} ${p.productCode} ${p.oemNumber} ${bName} ${cName} ${pModels.join(" ")}`);
        const tokensOk = qTokens.every((tok) => hay.includes(tok));
        const compactOk =
          qCompact.length >= 3 &&
          (compactCode(p.productCode).includes(qCompact) || compactCode(p.oemNumber).includes(qCompact));
        if (!tokensOk && !compactOk) continue;
      }

      matchedCms.push(toCatalogProductFromCms(p, db));
    }
  }

  // 2) Filter Excel rows (skip condition filter if set, since Excel rows don't carry condition labels)
  const matchedExcel: IndexedExcelRow[] = [];
  if (sourceMode !== "cms" && !condFilter) {
    for (const r of rows) {
      if (sourceMode === "all") {
        if (overriddenSlugs.has(r.s) || (r.codeCompact && overriddenCodes.has(r.codeCompact))) {
          continue;
        }
      }
      if (resolvedBrandId && !r.brandIds.includes(resolvedBrandId)) continue;
      if (resolvedCategoryId && r.k !== resolvedCategoryId) continue;

      if (modelSearchNorm) {
        const modelHit = r.modelsLower.some((m) => m.includes(modelSearchNorm));
        if (!modelHit) continue;
      }

      if (oemNorm) {
        const oemHit =
          (oemCompact.length >= 2 &&
            (r.codeCompact.includes(oemCompact) || r.oemCompact.some((o) => o.includes(oemCompact)))) ||
          r.searchNorm.includes(oemNorm);
        if (!oemHit) continue;
      }

      if (qNorm) {
        const tokensOk = qTokens.every((tok) => r.searchNorm.includes(tok));
        const compactOk =
          !tokensOk &&
          qCompact.length >= 3 &&
          (r.codeCompact.includes(qCompact) || r.oemCompact.some((o) => o.includes(qCompact)));
        if (!tokensOk && !compactOk) continue;
      }

      matchedExcel.push(r);
    }
  }

  const total = matchedCms.length + matchedExcel.length;
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * limit;
  const end = start + limit;

  const pageItems: CatalogProduct[] = [];
  for (let i = start; i < end && i < total; i++) {
    if (i < matchedCms.length) {
      pageItems.push(matchedCms[i]);
    } else {
      pageItems.push(toCatalogProductFromExcel(matchedExcel[i - matchedCms.length], db));
    }
  }

  // Collect distinct models for the selected brand (CMS + Excel)
  const modelsSet = new Set<string>();
  if (resolvedBrandId) {
    for (const m of db.models) {
      if (m.status === "published" && m.brandId === resolvedBrandId) {
        modelsSet.add(m.name);
      }
    }
    const xlModels = brandModels.get(resolvedBrandId) ?? [];
    for (const m of xlModels) {
      modelsSet.add(m);
    }
  }

  // Merge CMS counts into brand/category counts for UI transparency
  const mergedBrandCounts: Record<string, number> = { ...brandCounts };
  const mergedCategoryCounts: Record<string, number> = { ...categoryCounts };
  for (const p of cmsPublished) {
    if (p.brandId) mergedBrandCounts[p.brandId] = (mergedBrandCounts[p.brandId] || 0) + 1;
    if (p.categoryId) mergedCategoryCounts[p.categoryId] = (mergedCategoryCounts[p.categoryId] || 0) + 1;
  }

  return {
    items: pageItems,
    total,
    excelTotal: rows.length,
    cmsTotal: cmsPublished.length,
    page,
    totalPages,
    limit,
    models: Array.from(modelsSet),
    brandCounts: mergedBrandCounts,
    categoryCounts: mergedCategoryCounts,
  };
}
