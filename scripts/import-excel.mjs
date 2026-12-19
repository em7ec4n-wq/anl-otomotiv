import fs from "node:fs";
import path from "node:path";
import XLSX from "xlsx";

const inputPath =
  process.argv[2] ||
  "/Users/emre/.gemini/antigravity/brain/482d9fce-2276-4f20-9b14-2013de9926de/.user_uploaded/media_1797670748620_c8fa80f0.xlsx";
const outputPath = path.resolve(process.cwd(), "src/data/excel-catalog.json");

function cleanText(val) {
  return String(val ?? "")
    .replace(/\r\n/g, " ")
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function splitLinesUnique(val) {
  const seen = new Set();
  const out = [];
  for (const part of String(val ?? "").split(/\r?\n/)) {
    const cleaned = part.replace(/\s+/g, " ").trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
  }
  return out;
}

function slugifyTr(input) {
  const map = {
    ç: "c",
    Ç: "c",
    ğ: "g",
    Ğ: "g",
    ı: "i",
    İ: "i",
    ö: "o",
    Ö: "o",
    ş: "s",
    Ş: "s",
    ü: "u",
    Ü: "u",
  };
  return String(input ?? "")
    .trim()
    .split("")
    .map((ch) => map[ch] ?? ch)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const BRAND_MAP = {
  VOLVO: "brand-volvo",
  DAF: "brand-daf",
  FORD: "brand-ford-trucks",
  IVECO: "brand-iveco",
  MAN: "brand-man",
  MERCEDES: "brand-mercedes-benz",
  RENAULT: "brand-renault-trucks",
  SCANIA: "brand-scania",
};

function resolveBrands(code, rawBrand, models) {
  const tokens = splitLinesUnique(rawBrand).map((b) => b.toUpperCase());
  const mapped = [];
  let isUniversal = false;

  for (const t of tokens) {
    if (t === "UNIVERSAL") {
      isUniversal = true;
    } else if (BRAND_MAP[t] && !mapped.includes(BRAND_MAP[t])) {
      mapped.push(BRAND_MAP[t]);
    }
  }

  // Handle the 3 rows with empty brand column based on explicit code prefix + model text
  if (mapped.length === 0 && !isUniversal) {
    const upperCode = code.toUpperCase();
    const modelJoin = models.join(" ").toUpperCase();
    if (upperCode.startsWith("M500") || upperCode.startsWith("M600") || modelJoin.includes("TG-S") || modelJoin.includes("TG-A")) {
      mapped.push("brand-man");
    } else if (upperCode.startsWith("MB50") || upperCode.startsWith("MB60") || modelJoin.includes("ACTROS")) {
      mapped.push("brand-mercedes-benz");
    } else if (upperCode.startsWith("D70") || upperCode.startsWith("D80")) {
      mapped.push("brand-daf");
    } else if (upperCode.startsWith("F40")) {
      mapped.push("brand-ford-trucks");
    } else if (upperCode.startsWith("S80") || upperCode.startsWith("S90")) {
      mapped.push("brand-scania");
    } else if (upperCode.startsWith("R80")) {
      mapped.push("brand-renault-trucks");
    } else if (upperCode.startsWith("IV90")) {
      mapped.push("brand-iveco");
    }
  }

  if (mapped.length === 0) {
    return { brandId: "universal", brandIds: ["universal"] };
  }
  return { brandId: mapped[0], brandIds: mapped };
}

function classifyCategory(desc) {
  const t = desc.toLocaleUpperCase("tr-TR");

  // Lighting
  if (/(^|[\s,/\-(])(FAR|FARI|SİNYAL|SİS|STOP|LAMBA|LAMBASI|REFLEKTÖR|PLAKA LAMBA|TEPE LAMBA|İÇ AYDINLATMA|AYDINLATMA|PARK LAMBA)/.test(t) && !/FAR ÇERÇEVESİ|FAR BAKALİTİ|FAR YIKAMA/.test(t)) {
    return "cat-aydinlatma";
  }
  if (/FAR YIKAMA/.test(t)) return "cat-aydinlatma";

  // Mirrors & exterior accessories
  if (/(AYNA|AYNASI|KAPI RÜZGARLIĞI|CAM RÜZGARLIĞI|TOZLUK|PASPAS|BAYRAK|KORNA)/.test(t)) {
    return "cat-ayna-aksesuar";
  }

  // Filters
  if (/(FİLTRE|FİLTRESİ|HAVA FİLTRE|YAĞ FİLTRE|MAZOT FİLTRE|POLEN)/.test(t)) {
    return "cat-filtre";
  }

  // Cooling
  if (/(RADYATÖR|İMPELER|DEVİRDAİM|TERMOSTAT|FAN|GENLEŞME|SU DEPOSU|SU TANKI|İNTERCOOLER|KALORİFER)/.test(t)) {
    return "cat-sogutma";
  }

  // Fuel system
  if (/(MAZOT|YAKIT|ENJEKTÖR|ADBLUE|ŞAMANDIRA|WEBASTO)/.test(t) && !/TAMPON/.test(t)) {
    return "cat-yakit";
  }

  // Brake system
  if (/(FREN|BALATA|DİSK|KALİPER|KAMPANA)/.test(t)) {
    return "cat-fren";
  }

  // Clutch
  if (/(DEBRİYAJ|BASKI|VOLAN)/.test(t)) {
    return "cat-debriyaj";
  }

  // Gearbox / transmission
  if (/(ŞANZIMAN|VİTES|DEFRANSİYEL|DİFERANSİYEL|ŞAFT)/.test(t)) {
    return "cat-sanziman";
  }

  // Suspension
  if (/(AMORTİSÖR|KÖRÜK|MAKAS|BURÇ|BURCU|PORYA|ROTİL|SALINCAK|DENGE|VİRAJ)/.test(t) || /(^|[\s,/\-(])ROT($|[\s,/\-)])/.test(t)) {
    return "cat-suspansiyon";
  }

  // Engine
  if (/(MOTOR|YAĞ POMPA|KARTER|TURBO|KOMPRESÖR|EGZOZ|SİLİNDİR|SUBAP|KAYIŞ|GERGİ|CONTA|MANİFOLT|BİEL|KRANK|PİSTON)/.test(t)) {
    return "cat-motor";
  }

  // Cabin & electrical
  if (/(AKÜ|SİGORTA|ROLE|RÖLE|SENSÖR|MÜŞİR|KABLO|ANAHTAR|DÜĞME|MARŞ|ALTERNATÖR|SİLECEK|CAM KRİKO|CAM KALDIRMA|KİLİT|KLİMA|HOPARLÖR|KADRAN|GÖSTERGE|KORUYUCU KAPAK AKÜ|SİGORTA KAPAĞI)/.test(t)) {
    return "cat-kabin-elektrik";
  }

  // Body parts (Tampon, Panjur, Basamak, Çamurluk, Kapı, Güneşlik, Rüzgarlık, Karlık, Panel, Far çerçevesi vs.)
  if (/(TAMPON|PANJUR|BASAMAK|ÇAMURLUK|ÇAMURLUĞU|KAPI|GÜNEŞLİK|RÜZGARLIK|KARLIK|PANEL|IZGARA|BAKALİT|ÇERÇEVE|SPOYLER|KABİN|KÖŞE|UZANTI|BRAKET|MENTEŞE|KAVRAM|KAPAK|KAPAĞI|DÖŞEME|KOLU|TUTMA|ETEK|ÖN GÖĞÜS|TAVAN|YAN|ARKA|ÖN|ALT|ÜST)/.test(t)) {
    return "cat-kaporta";
  }

  return "cat-kaporta";
}

const wb = XLSX.readFile(inputPath);
const sheet = wb.Sheets["Son Hali"];
if (!sheet) {
  throw new Error("'Son Hali' sheet not found in Excel file.");
}

const rawRows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
const dataRows = rawRows.slice(1);

const items = [];
const usedSlugs = new Set();
const brandCounts = {};
const categoryCounts = {};
const fallbackItems = [];

for (let i = 0; i < dataRows.length; i++) {
  const [rawCode, rawOem, rawDesc, rawModel, rawBrand, rawPrice] = dataRows[i];
  const code = cleanText(rawCode);
  const name = cleanText(rawDesc);
  if (!code || !name) continue;

  const oems = splitLinesUnique(rawOem);
  const models = splitLinesUnique(rawModel);
  const { brandId, brandIds } = resolveBrands(code, rawBrand, models);
  const categoryId = classifyCategory(name);

  if (
    categoryId === "cat-kaporta" &&
    !/(TAMPON|PANJUR|BASAMAK|ÇAMURLUK|ÇAMURLUĞU|KAPI|GÜNEŞLİK|RÜZGARLIK|KARLIK|PANEL|IZGARA|BAKALİT|ÇERÇEVE|SPOYLER|KABİN|KÖŞE|UZANTI|BRAKET|MENTEŞE|KAPAK|KAPAĞI|ETEK|TAVAN|KOLU|EKİ|DEMİRİ|SAC|SACİ|SACİ|BAĞLANTI|ŞASE|ŞASİ|TAMPON|BORU|HORTUM|CAM|BANT|LASTİK|FITIL|FİTİL|ARM|PLAKA|AMBLEM|LOGO|YAZI|ÇITA|DİREK)/.test(
      name.toLocaleUpperCase("tr-TR")
    )
  ) {
    fallbackItems.push([code, name]);
  }

  const priceNum = Number(String(rawPrice ?? "").replace(",", "."));
  const priceUsd =
    Number.isFinite(priceNum) && priceNum > 0 ? Math.round(priceNum * 100) / 100 : null;

  const baseSlug = `${slugifyTr(code)}-${slugifyTr(name).slice(0, 56)}`.replace(/-+$/, "");
  let slug = baseSlug || slugifyTr(code);
  let suffix = 2;
  while (usedSlugs.has(slug)) {
    slug = `${baseSlug}-${suffix++}`;
  }
  usedSlugs.add(slug);

  const item = {
    c: code, // productCode
    s: slug, // slug
    n: name, // name
    o: oems, // oemNumbers
    m: models, // models
    b: brandId, // primary brandId ("universal" if universal)
    bs: brandIds.length > 1 ? brandIds : undefined, // multi-brand only if >1
    k: categoryId, // categoryId
    p: priceUsd, // numeric USD list price
  };

  // Strip undefined
  if (!item.bs) delete item.bs;
  items.push(item);

  for (const bid of brandIds) {
    brandCounts[bid] = (brandCounts[bid] || 0) + 1;
  }
  categoryCounts[categoryId] = (categoryCounts[categoryId] || 0) + 1;
}

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(items));

const bytes = fs.statSync(outputPath).size;
console.log(`Generated ${items.length} products -> ${outputPath} (${(bytes / 1024).toFixed(1)} KB)`);
console.log("Brand counts:", brandCounts);
console.log("Category counts:", categoryCounts);
console.log(`Unmatched fallback samples (${fallbackItems.length}):`, fallbackItems.slice(0, 20));
