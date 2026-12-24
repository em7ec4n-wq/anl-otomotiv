"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  Sliders,
  Trash2,
  Truck,
  Upload,
  X,
} from "lucide-react";
import { useSiteData } from "@/components/SiteDataProvider";
import { AuthExpiredError, slugifyTr, uploadImageToServer } from "@/lib/db";
import { downloadProductTemplateCsv, parseBulkProductsFile } from "@/lib/bulk-import";
import type { CatalogProduct, CatalogQueryResponse } from "@/lib/catalog-types";
import type { Brand, Category, FaqItem, HeroSlide, Product, VehicleModel } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

type AdminTab =
  | "overview"
  | "products"
  | "brands"
  | "models"
  | "categories"
  | "sliders"
  | "media"
  | "contact"
  | "whatsapp"
  | "faqs"
  | "seo"
  | "settings";

const NAV_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "overview", label: "Genel Bakış", icon: LayoutDashboard },
  { id: "products", label: "Ürünler", icon: Package },
  { id: "brands", label: "Markalar", icon: Truck },
  { id: "models", label: "Araç Modelleri", icon: Layers },
  { id: "categories", label: "Kategoriler", icon: Database },
  { id: "sliders", label: "Slider Yönetimi", icon: Sliders },
  { id: "media", label: "Medya Kütüphanesi", icon: ImageIcon },
  { id: "contact", label: "İletişim Bilgileri", icon: Phone },
  { id: "whatsapp", label: "WhatsApp Ayarları", icon: MessageCircle },
  { id: "faqs", label: "Sıkça Sorulan Sorular", icon: HelpCircle },
  { id: "seo", label: "SEO Ayarları", icon: Globe },
  { id: "settings", label: "Site Ayarları", icon: Settings },
];

export function AdminClient() {
  const { db, refreshDb, updateDb, replaceDb, resetDb } = useSiteData();

  const [authed, setAuthed] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; variant: "success" | "error" } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session/", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { authenticated: false }))
      .then((data: { authenticated?: boolean }) => {
        if (active) {
          setAuthed(Boolean(data.authenticated));
          setAuthChecking(false);
        }
      })
      .catch(() => {
        if (active) {
          setAuthed(false);
          setAuthChecking(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string, variant: "success" | "error" = "success") => {
    setToast({ msg, variant });
    window.setTimeout(() => setToast(null), 3500);
  };

  const handleAuthError = (err: unknown) => {
    if (err instanceof AuthExpiredError) {
      setAuthed(false);
      setLoginError(err.message);
      showToast(err.message, "error");
      return true;
    }
    return false;
  };

  const safeUpdateDb = async (updater: (prev: typeof db) => typeof db): Promise<boolean> => {
    setSaving(true);
    try {
      await updateDb(updater);
      return true;
    } catch (err) {
      if (!handleAuthError(err)) {
        const msg = err instanceof Error ? err.message : "Değişiklikler sunucuya kaydedilemedi.";
        showToast(msg, "error");
      }
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginSubmitting(true);
    setLoginError("");
    try {
      const res = await fetch("/api/admin/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setLoginError(data.error || "Kullanıcı adı veya şifre hatalı.");
        return;
      }
      setAuthed(true);
      setPassword("");
      await refreshDb();
    } catch {
      setLoginError("Sunucuya bağlanılamadı. Lütfen tekrar deneyin.");
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout/", { method: "POST" });
    } catch {
      // Ignore
    }
    setAuthed(false);
    setPassword("");
  };

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#101114] px-4 py-12 text-sm font-semibold text-zinc-300">
        Oturum kontrol ediliyor...
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#101114] px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white p-7 shadow-2xl">
          <div className="mb-6 flex flex-col items-center text-center">
            <img
              src="/images/anl/01-logo/anl-otomotiv-logo-seffaf.png"
              alt="ANL Otomotiv"
              className="h-14 w-auto object-contain"
            />
            <h1 className="font-display mt-4 text-2xl font-extrabold text-[#101114]">
              ANL Otomotiv Yönetim Paneli
            </h1>
            <p className="mt-1 text-xs text-zinc-500">
              İçerik, ürün kataloğu ve WhatsApp ayarlarını yönetmek için giriş yapın.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="adm-user" className="mb-1 block text-xs font-bold text-zinc-700">
                Kullanıcı Adı
              </label>
              <input
                id="adm-user"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="h-11 w-full rounded-xl border border-[#E4E4E7] px-3.5 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="adm-pass" className="mb-1 block text-xs font-bold text-zinc-700">
                Şifre
              </label>
              <input
                id="adm-pass"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 w-full rounded-xl border border-[#E4E4E7] px-3.5 text-sm text-[#101114] focus:border-[#E50914] focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-[#B80000]">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loginSubmitting}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#E50914] text-sm font-bold text-white transition hover:bg-[#B80000] disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {loginSubmitting ? "Giriş Yapılıyor..." : "Giriş Yap"}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between border-t border-[#F5F5F5] pt-4 text-xs text-zinc-500">
            <Link href="/" className="font-semibold text-[#101114] hover:text-[#E50914]">
              ← Siteye Dön
            </Link>
            <span>Güvenli Sunucu Oturumu</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F5F5F5] text-[#101114]">
      {/* Toast */}
      {toast && (
        <div
          role={toast.variant === "error" ? "alert" : "status"}
          className={`fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${
            toast.variant === "error" ? "bg-[#B80000]" : "bg-[#101114]"
          }`}
        >
          {toast.variant === "error" ? (
            <X className="h-4 w-4 text-white" />
          ) : (
            <Check className="h-4 w-4 text-[#25D366]" />
          )}
          {toast.msg}
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-[#101114] text-white lg:flex">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Link href="/" className="rounded-lg bg-white px-2.5 py-1.5">
            <img
              src="/images/anl/01-logo/anl-otomotiv-logo-seffaf.png"
              alt="ANL Otomotiv"
              className="h-8 w-auto object-contain"
            />
          </Link>
          <span className="rounded bg-[#E50914] px-2 py-0.5 text-[10px] font-bold uppercase">
            Panel
          </span>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                  active
                    ? "bg-[#E50914] text-white"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3 space-y-1.5">
          <Link
            href="/"
            target="_blank"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Siteyi Görüntüle
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-red-600 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Çıkış Yap
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col bg-[#101114] text-white">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
              <span className="font-display text-lg font-bold">ANL Yönetim</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold ${
                      active ? "bg-[#E50914] text-white" : "text-zinc-300 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-white/10 p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-zinc-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                Çıkış Yap
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E4E4E7] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-[#E4E4E7] p-2 lg:hidden"
              aria-label="Menüyü aç"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-xl font-extrabold text-[#101114] sm:text-2xl">
              {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`hidden rounded-full px-3 py-1 text-xs font-semibold sm:inline-flex ${
                saving
                  ? "bg-amber-50 text-amber-700"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {saving ? "Canlıya kaydediliyor..." : "Canlı Veritabanı Bağlı"}
            </span>
            <Link
              href="/"
              className="rounded-xl border border-[#E4E4E7] px-3 py-1.5 text-xs font-bold text-[#101114] hover:border-[#E50914] hover:text-[#E50914]"
            >
              Siteye Git
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          {activeTab === "overview" && (
            <OverviewPanel
              db={db}
              onNavigate={setActiveTab}
              onExportJson={() => {
                const blob = new Blob([JSON.stringify(db, null, 2)], {
                  type: "application/json",
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `anl-otomotiv-yedek-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
                showToast("Veritabanı yedeği indirildi.");
              }}
              onImportJson={async (file) => {
                setSaving(true);
                try {
                  const text = await file.text();
                  const parsed = JSON.parse(text);
                  await replaceDb(parsed);
                  showToast("Veritabanı yedeği canlıya geri yüklendi.");
                } catch (err) {
                  if (!handleAuthError(err)) {
                    showToast(
                      err instanceof Error ? err.message : "Geçersiz JSON yedek dosyası.",
                      "error"
                    );
                  }
                } finally {
                  setSaving(false);
                }
              }}
              onReset={async () => {
                setSaving(true);
                try {
                  await resetDb();
                  showToast("Varsayılan başlangıç verileri canlıda geri yüklendi.");
                } catch (err) {
                  if (!handleAuthError(err)) {
                    showToast(
                      err instanceof Error ? err.message : "Sıfırlama başarısız oldu.",
                      "error"
                    );
                  }
                } finally {
                  setSaving(false);
                }
              }}
            />
          )}

          {activeTab === "products" && (
            <ProductsPanel db={db} saveDb={safeUpdateDb} showToast={showToast} onAuthError={handleAuthError} />
          )}

          {activeTab === "brands" && (
            <BrandsPanel db={db} saveDb={safeUpdateDb} showToast={showToast} />
          )}

          {activeTab === "models" && (
            <ModelsPanel db={db} saveDb={safeUpdateDb} showToast={showToast} />
          )}

          {activeTab === "categories" && (
            <CategoriesPanel db={db} saveDb={safeUpdateDb} showToast={showToast} />
          )}

          {activeTab === "sliders" && (
            <SlidersPanel db={db} saveDb={safeUpdateDb} showToast={showToast} />
          )}

          {activeTab === "media" && (
            <MediaPanel db={db} saveDb={safeUpdateDb} showToast={showToast} onAuthError={handleAuthError} />
          )}

          {activeTab === "contact" && (
            <ContactSettingsPanel db={db} saveDb={safeUpdateDb} showToast={showToast} />
          )}

          {activeTab === "whatsapp" && (
            <WhatsAppSettingsPanel db={db} saveDb={safeUpdateDb} showToast={showToast} />
          )}

          {activeTab === "faqs" && (
            <FaqsPanel db={db} saveDb={safeUpdateDb} showToast={showToast} />
          )}

          {activeTab === "seo" && (
            <SeoSettingsPanel db={db} saveDb={safeUpdateDb} showToast={showToast} />
          )}

          {activeTab === "settings" && (
            <GeneralSettingsPanel db={db} saveDb={safeUpdateDb} showToast={showToast} />
          )}
        </main>
      </div>
    </div>
  );
}

/* ==================== 1. OVERVIEW ==================== */
function OverviewPanel({
  db,
  onNavigate,
  onExportJson,
  onImportJson,
  onReset,
}: {
  db: ReturnType<typeof useSiteData>["db"];
  onNavigate: (tab: AdminTab) => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onReset: () => void;
}) {
  const [liveTotalCount, setLiveTotalCount] = useState(db.products.length);
  const [liveExcelCount, setLiveExcelCount] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/katalog/?limit=1", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: CatalogQueryResponse | null) => {
        if (active && data) {
          if (typeof data.total === "number") setLiveTotalCount(data.total);
          if (typeof data.excelTotal === "number") setLiveExcelCount(data.excelTotal);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [db.products.length]);

  const stats = [
    {
      label: "Toplam Ürün",
      value: liveTotalCount.toLocaleString("tr-TR"),
      sub:
        liveExcelCount > 0
          ? `${db.products.length} özel + ${liveExcelCount.toLocaleString("tr-TR")} Excel`
          : "Yayındaki ürün",
      tab: "products" as AdminTab,
    },
    { label: "Araç Markası", value: db.brands.length, sub: "Kayıtlı marka", tab: "brands" as AdminTab },
    { label: "Araç Modeli", value: db.models.length, sub: "Temel model", tab: "models" as AdminTab },
    { label: "Kategori", value: db.categories.length, sub: "Parça grubu", tab: "categories" as AdminTab },
    { label: "Slider", value: db.slides.length, sub: "Ana sayfa", tab: "sliders" as AdminTab },
    { label: "SSS Kaydı", value: db.faqs.length, sub: "Soru / cevap", tab: "faqs" as AdminTab },
  ];

  return (
    <div className="space-y-6">
      {!db.whatsapp.number && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
          <div className="text-sm text-amber-900">
            <strong>WhatsApp Numarası Henüz Tanımlanmadı:</strong> Müşteri onaylı WhatsApp hattını{" "}
            <em>WhatsApp Ayarları</em> bölümünden girdiğinizde tüm butonlar doğrudan{" "}
            <code>wa.me</code> üzerinden çalışır.
          </div>
          <button
            type="button"
            onClick={() => onNavigate("whatsapp")}
            className="shrink-0 rounded-xl bg-[#25D366] px-4 py-2 text-xs font-bold text-white"
          >
            Numara Tanımla
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => onNavigate(s.tab)}
            className="rounded-2xl border border-[#E4E4E7] bg-white p-4 text-left shadow-sm transition hover:border-[#E50914]"
          >
            <p className="text-xs font-semibold text-zinc-500">{s.label}</p>
            <p className="font-display mt-1 text-3xl font-extrabold text-[#101114]">{s.value}</p>
            {s.sub && <p className="mt-0.5 text-[11px] font-medium text-zinc-500">{s.sub}</p>}
          </button>
        ))}
      </div>

      {liveExcelCount > 0 && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 sm:flex-row sm:items-center">
          <div className="text-sm text-emerald-950">
            <strong>Excel Fiyat Listesi Aktif:</strong>{" "}
            <strong>{liveExcelCount.toLocaleString("tr-TR")} ürün</strong> site kataloğunda arama,
            marka/model ve OEM filtrelemesiyle yayındadır. USD liste fiyatlarını{" "}
            <button
              type="button"
              onClick={() => onNavigate("settings")}
              className="font-bold underline hover:text-[#E50914]"
            >
              Site Ayarları
            </button>{" "}
            sekmesinden tek tıkla gizleyebilir veya gösterebilirsiniz.
          </div>
          <Link
            href="/yedek-parcalar/"
            target="_blank"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#101114] px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800"
          >
            Katalogda Gör
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-sm">
        <h2 className="font-display text-lg font-extrabold text-[#101114]">
          Veritabanı Yedekleme &amp; Geri Yükleme
        </h2>
        <p className="mt-1 text-xs text-zinc-600">
          Tüm ürün, marka, model, slider ve ayar verilerinizi JSON olarak yedekleyebilir veya başka
          bir tarayıcıya aktarabilirsiniz.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-2 rounded-xl bg-[#101114] px-4 py-2.5 text-xs font-bold text-white hover:bg-zinc-800"
          >
            <Download className="h-4 w-4" />
            JSON Yedek İndir
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-xs font-bold text-[#101114] hover:border-[#E50914]">
            <Upload className="h-4 w-4" />
            JSON Yedek Yükle
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onImportJson(f);
              }}
            />
          </label>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-[#B80000] hover:bg-red-100"
          >
            <RotateCcw className="h-4 w-4" />
            Varsayılana Sıfırla
          </button>
        </div>
      </div>
    </div>
  );
}

/* ==================== 2. PRODUCTS + BULK EXCEL/CSV ==================== */
type SaveDbFn = (updater: (prev: ReturnType<typeof useSiteData>["db"]) => ReturnType<typeof useSiteData>["db"]) => Promise<boolean>;
type ToastFn = (msg: string, variant?: "success" | "error") => void;

function ProductsPanel({
  db,
  saveDb,
  showToast,
  onAuthError,
}: {
  db: ReturnType<typeof useSiteData>["db"];
  saveDb: SaveDbFn;
  showToast: ToastFn;
  onAuthError: (err: unknown) => boolean;
}) {
  const emptyProduct = (): Product => ({
    id: `prod-${Date.now()}`,
    name: "",
    slug: "",
    images: [],
    brandId: "",
    modelIds: [],
    categoryId: "",
    oemNumber: "",
    productCode: "",
    description: "",
    technicalNotes: "",
    price: "",
    stockStatus: "",
    condition: "",
    compatibilityVerified: false,
    isRepresentativeImage: false,
    sahibindenUrl: "",
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  const [editing, setEditing] = useState<Product | null>(null);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"cms" | "excel">("cms");
  const [excelQuery, setExcelQuery] = useState("");
  const [excelBrand, setExcelBrand] = useState("");
  const [excelPage, setExcelPage] = useState(1);
  const [excelItems, setExcelItems] = useState<CatalogProduct[]>([]);
  const [excelTotal, setExcelTotal] = useState(0);
  const [excelCatalogCount, setExcelCatalogCount] = useState(0);
  const [excelTotalPages, setExcelTotalPages] = useState(1);
  const [excelLoading, setExcelLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/katalog/?limit=1", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: CatalogQueryResponse | null) => {
        if (active && data && typeof data.excelTotal === "number") {
          setExcelCatalogCount(data.excelTotal);
          if (data.excelTotal === 0 && viewMode === "excel") {
            setViewMode("cms");
          }
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [viewMode]);

  useEffect(() => {
    if (viewMode !== "excel") return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setExcelLoading(true);
      try {
        const sp = new URLSearchParams();
        sp.set("source", "excel");
        sp.set("page", String(excelPage));
        sp.set("limit", "25");
        if (excelQuery.trim()) sp.set("q", excelQuery.trim());
        if (excelBrand) sp.set("brand", excelBrand);
        const res = await fetch(`/api/katalog/?${sp.toString()}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Liste alınamadı.");
        const data = (await res.json()) as CatalogQueryResponse;
        setExcelItems(data.items);
        setExcelTotal(data.total);
        setExcelTotalPages(data.totalPages);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          showToast("Excel ürün listesi yüklenemedi.", "error");
        }
      } finally {
        if (!controller.signal.aborted) setExcelLoading(false);
      }
    }, 200);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [viewMode, excelQuery, excelBrand, excelPage, showToast]);

  const handleImportExcelToEditor = (item: CatalogProduct) => {
    const existing = db.products.find(
      (p) =>
        p.slug === item.slug ||
        (item.productCode &&
          p.productCode.trim().toLowerCase() === item.productCode.trim().toLowerCase())
    );
    if (existing) {
      setEditing(existing);
      setViewMode("cms");
      showToast("Bu ürün zaten özel listede mevcut; düzenleme ekranı açıldı.");
      return;
    }
    setEditing({
      id: `prod-${Date.now()}`,
      name: item.name,
      slug: item.slug,
      images: item.images,
      brandId: item.brandId === "universal" ? "" : item.brandId,
      modelIds: [],
      categoryId: item.categoryId,
      oemNumber: item.oemNumber,
      productCode: item.productCode,
      description: item.description,
      technicalNotes: item.technicalNotes || "",
      price: item.price,
      stockStatus: "",
      condition: "",
      compatibilityVerified: false,
      isRepresentativeImage: true,
      sahibindenUrl: "",
      status: "published",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setViewMode("cms");
    showToast("Excel ürünü düzenleme formuna aktarıldı. Kaydettiğinizde sitedeki kaydı günceller.");
  };

  const brandModels = useMemo(() => {
    if (!editing?.brandId) return [];
    return db.models.filter((m) => m.brandId === editing.brandId);
  }, [db.models, editing?.brandId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    const finalSlug = editing.slug.trim() || slugifyTr(editing.name);
    const nextItem: Product = {
      ...editing,
      slug: finalSlug,
      updatedAt: new Date().toISOString(),
    };

    const ok = await saveDb((prev) => {
      const exists = prev.products.some((p) => p.id === nextItem.id);
      return {
        ...prev,
        products: exists
          ? prev.products.map((p) => (p.id === nextItem.id ? nextItem : p))
          : [nextItem, ...prev.products],
      };
    });
    if (ok) {
      setEditing(null);
      showToast("Ürün canlıya kaydedildi.");
    }
  };

  const handleBulkUpload = async (file: File) => {
    try {
      const res = await parseBulkProductsFile(file, db.brands, db.models, db.categories);
      if (res.products.length > 0) {
        const ok = await saveDb((prev) => ({
          ...prev,
          products: [...res.products, ...prev.products],
        }));
        if (!ok) return;
      }
      setImportFeedback(
        `${res.products.length} ürün eklendi${res.skipped ? `, ${res.skipped} satır atlandı` : ""}.`
      );
      showToast(`${res.products.length} ürün toplu olarak canlıya aktarıldı.`);
    } catch {
      setImportFeedback("Dosya okunamadı. Lütfen geçerli bir .xlsx veya .csv dosyası yükleyin.");
    }
  };

  const handleImageFile = async (file: File) => {
    if (!editing) return;
    try {
      const uploaded = await uploadImageToServer(file);
      setEditing((prev) =>
        prev ? { ...prev, images: [...prev.images, uploaded.url] } : prev
      );
      showToast("Görsel sunucuya yüklendi.");
    } catch (err) {
      if (!onAuthError(err)) {
        showToast(err instanceof Error ? err.message : "Görsel yüklenemedi.", "error");
      }
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEditing(emptyProduct())}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#B80000]"
          >
            <Plus className="h-4 w-4" />
            Yeni Ürün Ekle
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-xs font-bold text-[#101114] hover:border-[#E50914]">
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            Excel / CSV Toplu Yükle
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleBulkUpload(f);
                e.target.value = "";
              }}
            />
          </label>

          <button
            type="button"
            onClick={downloadProductTemplateCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-[#F5F5F5] px-3.5 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-200"
          >
            <Download className="h-3.5 w-3.5" />
            Örnek Şablon (.csv)
          </button>
        </div>

        <span className="text-xs font-semibold text-zinc-500">
          {excelCatalogCount > 0
            ? `Toplam ${(db.products.length + excelCatalogCount).toLocaleString("tr-TR")} ürün (${db.products.length} özel + ${excelCatalogCount.toLocaleString("tr-TR")} Excel)`
            : `Toplam ${db.products.length} ürün`}
        </span>
      </div>

      {/* Mode Switcher: Özel Ürünler vs Excel Fiyat Listesi */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {excelCatalogCount > 0 ? (
          <div className="inline-flex rounded-xl border border-[#E4E4E7] bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setViewMode("cms")}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                viewMode === "cms"
                  ? "bg-[#101114] text-white"
                  : "text-zinc-600 hover:bg-[#F5F5F5] hover:text-[#101114]"
              }`}
            >
              Özel / Panel Ürünleri ({db.products.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("excel")}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                viewMode === "excel"
                  ? "bg-[#E50914] text-white"
                  : "text-zinc-600 hover:bg-[#F5F5F5] hover:text-[#101114]"
              }`}
            >
              Excel Fiyat Listesi ({excelCatalogCount.toLocaleString("tr-TR")})
            </button>
          </div>
        ) : (
          <div />
        )}

        <Link
          href="/yedek-parcalar/"
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-bold text-[#101114] hover:border-[#E50914] hover:text-[#E50914]"
        >
          Sitedeki Katalogda Gör
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {importFeedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {importFeedback}
        </div>
      )}

      {/* Product Editor Form */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-[#E50914]/40 bg-white p-5 shadow-md"
        >
          <div className="flex items-center justify-between border-b border-[#F5F5F5] pb-3">
            <h3 className="font-display text-lg font-extrabold text-[#101114]">
              Ürün Bilgileri
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg p-1 text-zinc-500 hover:bg-[#F5F5F5]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">Ürün Adı *</label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">OEM Numarası</label>
              <input
                type="text"
                value={editing.oemNumber}
                onChange={(e) => setEditing({ ...editing, oemNumber: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">Ürün Kodu</label>
              <input
                type="text"
                value={editing.productCode}
                onChange={(e) => setEditing({ ...editing, productCode: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">Araç Markası</label>
              <select
                value={editing.brandId}
                onChange={(e) =>
                  setEditing({ ...editing, brandId: e.target.value, modelIds: [] })
                }
                className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
              >
                <option value="">Seçiniz</option>
                {db.brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">Kategori</label>
              <select
                value={editing.categoryId}
                onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
              >
                <option value="">Seçiniz</option>
                {db.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">Yayın Durumu</label>
              <select
                value={editing.status}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value as "published" | "draft" })
                }
                className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
              >
                <option value="published">Yayında</option>
                <option value="draft">Taslak</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Fiyat (İsteğe Bağlı — Boşsa Gizlenir)
              </label>
              <input
                type="text"
                value={editing.price}
                onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                placeholder="Örn: 4.500 TL"
                className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Stok Bilgisi (İsteğe Bağlı)
              </label>
              <input
                type="text"
                value={editing.stockStatus}
                onChange={(e) => setEditing({ ...editing, stockStatus: e.target.value })}
                placeholder="Boş bırakılabilir"
                className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Ürün Durumu (İsteğe Bağlı)
              </label>
              <input
                type="text"
                value={editing.condition ?? ""}
                onChange={(e) => setEditing({ ...editing, condition: e.target.value })}
                placeholder="Örn: Sıfır, Orijinal, Eşdeğer"
                className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
              />
            </div>
          </div>

          {/* Models Multi-select */}
          {brandModels.length > 0 && (
            <div>
              <label className="mb-1.5 block text-xs font-bold text-zinc-700">
                İlgili Araç Modelleri
              </label>
              <div className="flex flex-wrap gap-2">
                {brandModels.map((m) => {
                  const checked = editing.modelIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          modelIds: checked
                            ? editing.modelIds.filter((id) => id !== m.id)
                            : [...editing.modelIds, m.id],
                        })
                      }
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        checked
                          ? "bg-[#101114] text-white"
                          : "border border-[#E4E4E7] bg-[#F5F5F5] text-zinc-700"
                      }`}
                    >
                      {m.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-zinc-700">
              Sahibinden İlan Bağlantısı (İsteğe Bağlı — Manuel)
            </label>
            <input
              type="url"
              value={editing.sahibindenUrl}
              onChange={(e) => setEditing({ ...editing, sahibindenUrl: e.target.value })}
              placeholder="https://www.sahibinden.com/ilan/..."
              className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-zinc-700">Teknik Açıklama</label>
            <textarea
              rows={3}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full rounded-xl border border-[#E4E4E7] p-3 text-sm"
            />
          </div>

          {/* Images */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-zinc-700">Ürün Fotoğrafları</label>
            <div className="flex flex-wrap items-center gap-3">
              {editing.images.map((img, i) => (
                <div
                  key={i}
                  className="relative h-20 w-20 overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#F5F5F5] p-1"
                >
                  <img src={img} alt="" className="h-full w-full object-contain" />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        images: editing.images.filter((_, idx) => idx !== i),
                      })
                    }
                    className="absolute top-1 right-1 rounded-full bg-black/70 p-0.5 text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-zinc-400 text-[11px] font-semibold text-zinc-600 hover:border-[#E50914]">
                <Upload className="mb-1 h-4 w-4" />
                Yükle
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageFile(f);
                  }}
                />
              </label>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700">
            <input
              type="checkbox"
              checked={editing.compatibilityVerified}
              onChange={(e) =>
                setEditing({ ...editing, compatibilityVerified: e.target.checked })
              }
              className="h-4 w-4 accent-[#E50914]"
            />
            Araç uyumluluğu doğrulandı (&ldquo;Uyumlu Parça&rdquo; etiketi gösterilsin)
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-[#E4E4E7] px-4 py-2 text-xs font-bold"
            >
              İptal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E50914] px-5 py-2 text-xs font-bold text-white"
            >
              <Save className="h-4 w-4" />
              Kaydet
            </button>
          </div>
        </form>
      )}

      {/* Products List */}
      {viewMode === "cms" ? (
        <div className="overflow-x-auto rounded-2xl border border-[#E4E4E7] bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E4E4E7] bg-[#F5F5F5] text-xs font-bold uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-3">Ürün</th>
                <th className="px-4 py-3">Marka / Kategori</th>
                <th className="px-4 py-3">OEM</th>
                <th className="px-4 py-3">Durum</th>
                <th className="px-4 py-3 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F5F5]">
              {db.products.map((p) => {
                const bName = db.brands.find((b) => b.id === p.brandId)?.name ?? "—";
                const cName = db.categories.find((c) => c.id === p.categoryId)?.name ?? "—";
                return (
                  <tr key={p.id} className="hover:bg-[#F5F5F5]/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images[0] || "/images/anl/05-urun-ornekleri/fren-balatasi-takimi.webp"}
                          alt={p.name}
                          className="h-10 w-10 rounded-lg border border-[#E4E4E7] bg-white object-contain p-0.5"
                        />
                        <div>
                          <p className="font-bold text-[#101114]">{p.name}</p>
                          <p className="text-xs text-zinc-500">/{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-600">
                      {bName} • {cName}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-zinc-700">
                      {p.oemNumber || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          p.status === "published"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        {p.status === "published" ? "Yayında" : "Taslak"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEditing(p)}
                          className="rounded-lg border border-[#E4E4E7] px-2.5 py-1 text-xs font-bold hover:border-[#E50914] hover:text-[#E50914]"
                        >
                          Düzenle
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const ok = await saveDb((prev) => ({
                              ...prev,
                              products: prev.products.filter((x) => x.id !== p.id),
                            }));
                            if (ok) showToast("Ürün silindi.");
                          }}
                          className="rounded-lg border border-red-200 p-1.5 text-[#B80000] hover:bg-red-50"
                          aria-label="Sil"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-sm">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={excelQuery}
                onChange={(e) => {
                  setExcelQuery(e.target.value);
                  setExcelPage(1);
                }}
                placeholder="Ürün kodu, OEM numarası, parça adı veya model ara..."
                className="h-10 w-full rounded-xl border border-[#E4E4E7] pr-3 pl-9 text-xs font-medium text-[#101114] focus:border-[#E50914] focus:outline-none sm:text-sm"
              />
            </div>

            <select
              value={excelBrand}
              onChange={(e) => {
                setExcelBrand(e.target.value);
                setExcelPage(1);
              }}
              className="h-10 rounded-xl border border-[#E4E4E7] bg-white px-3 text-xs font-semibold text-[#101114] focus:border-[#E50914] focus:outline-none sm:text-sm"
            >
              <option value="">Tüm Markalar</option>
              {db.brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
              <option value="universal">Universal</option>
            </select>

            <span className="text-xs font-semibold text-zinc-500">
              {excelTotal.toLocaleString("tr-TR")} eşleşen kayıt
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E4E4E7] bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E4E4E7] bg-[#F5F5F5] text-xs font-bold uppercase text-zinc-500">
                <tr>
                  <th className="px-4 py-3">Ürün / Kod</th>
                  <th className="px-4 py-3">Marka / Modeller</th>
                  <th className="px-4 py-3">OEM</th>
                  <th className="px-4 py-3">Liste Fiyatı</th>
                  <th className="px-4 py-3 text-right">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F5F5]">
                {excelLoading && excelItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-xs text-zinc-500">
                      <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[#E50914]" />
                      Excel ürünleri yükleniyor...
                    </td>
                  </tr>
                ) : excelItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-xs text-zinc-500">
                      Aramanıza uygun Excel ürünü bulunamadı.
                    </td>
                  </tr>
                ) : (
                  excelItems.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F5F5F5]/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              item.images[0] ||
                              "/images/anl/04-kategoriler/kaporta-parcalari.webp"
                            }
                            alt={item.name}
                            className="h-10 w-10 shrink-0 rounded-lg border border-[#E4E4E7] bg-white object-contain p-0.5"
                          />
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold text-[#E50914]">
                              {item.productCode}
                            </p>
                            <p className="max-w-xs truncate font-bold text-[#101114]">
                              {item.name}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-600">
                        <p className="font-bold text-[#101114]">{item.brandName || "—"}</p>
                        <p className="max-w-[200px] truncate text-[11px] text-zinc-500">
                          {item.models.slice(0, 2).join(", ")}
                          {item.models.length > 2 ? ` +${item.models.length - 2}` : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-zinc-700">
                        {item.oemNumbers.length > 0 ? (
                          <>
                            {item.oemNumbers[0]}
                            {item.oemNumbers.length > 1 && (
                              <span className="ml-1 text-[11px] text-zinc-400">
                                +{item.oemNumbers.length - 1}
                              </span>
                            )}
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs font-bold text-[#101114]">
                        {item.price || "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/urunler/${item.slug}/`}
                            target="_blank"
                            className="rounded-lg border border-[#E4E4E7] px-2.5 py-1 text-xs font-bold text-zinc-700 hover:border-[#101114] hover:text-[#101114]"
                          >
                            Gör
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleImportExcelToEditor(item)}
                            className="rounded-lg bg-[#E50914] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#B80000]"
                          >
                            Düzenle
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {excelTotalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E4E4E7] bg-white px-4 py-3 text-xs">
              <span className="font-semibold text-zinc-500">
                Sayfa {excelPage} / {excelTotalPages} ({excelTotal.toLocaleString("tr-TR")} kayıt)
              </span>
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  disabled={excelLoading || excelPage <= 1}
                  onClick={() => setExcelPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] px-3 py-1.5 font-bold text-[#101114] hover:border-[#E50914] disabled:opacity-45"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Önceki
                </button>
                <button
                  type="button"
                  disabled={excelLoading || excelPage >= excelTotalPages}
                  onClick={() => setExcelPage((p) => Math.min(excelTotalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] px-3 py-1.5 font-bold text-[#101114] hover:border-[#E50914] disabled:opacity-45"
                >
                  Sonraki
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ==================== 3. BRANDS ==================== */
function BrandsPanel({
  db,
  saveDb,
  showToast,
}: {
  db: ReturnType<typeof useSiteData>["db"];
  saveDb: SaveDbFn;
  showToast: ToastFn;
}) {
  const [name, setName] = useState("");
  const [image, setImage] = useState("/images/anl/03-markalar/ford-trucks.webp");
  const [description, setDescription] = useState("");

  const addBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const item: Brand = {
      id: `brand-${Date.now()}`,
      name: name.trim(),
      slug: slugifyTr(name),
      image: image.trim() || "/images/anl/03-markalar/ford-trucks.webp",
      description: description.trim(),
      order: db.brands.length + 1,
      status: "published",
    };
    const ok = await saveDb((prev) => ({ ...prev, brands: [...prev.brands, item] }));
    if (ok) {
      setName("");
      setDescription("");
      showToast("Marka canlıya eklendi.");
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={addBrand}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-sm sm:grid-cols-4"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Yeni marka adı"
          className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-sm"
        />
        <input
          type="text"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          placeholder="Görsel yolu (/images/...)"
          className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-sm"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Kısa açıklama"
          className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-sm"
        />
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#E50914] px-4 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          Marka Ekle
        </button>
      </form>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {db.brands.map((b) => (
          <div
            key={b.id}
            className="flex items-center justify-between rounded-2xl border border-[#E4E4E7] bg-white p-3.5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <img
                src={b.image}
                alt={b.name}
                className="h-12 w-12 rounded-lg border border-[#F5F5F5] object-contain"
              />
              <div>
                <p className="font-bold text-[#101114]">{b.name}</p>
                <p className="text-[11px] text-zinc-500">/markalar/{b.slug}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                const ok = await saveDb((prev) => ({
                  ...prev,
                  brands: prev.brands.filter((x) => x.id !== b.id),
                }));
                if (ok) showToast("Marka silindi.");
              }}
              className="rounded-lg p-1.5 text-[#B80000] hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== 4. MODELS ==================== */
function ModelsPanel({
  db,
  saveDb,
  showToast,
}: {
  db: ReturnType<typeof useSiteData>["db"];
  saveDb: SaveDbFn;
  showToast: ToastFn;
}) {
  const [brandId, setBrandId] = useState(db.brands[0]?.id ?? "");
  const [name, setName] = useState("");

  const addModel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandId || !name.trim()) return;
    const item: VehicleModel = {
      id: `model-${Date.now()}`,
      brandId,
      name: name.trim(),
      slug: slugifyTr(name),
      status: "published",
    };
    const ok = await saveDb((prev) => ({ ...prev, models: [...prev.models, item] }));
    if (ok) {
      setName("");
      showToast("Araç modeli canlıya eklendi.");
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={addModel}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-sm sm:grid-cols-3"
      >
        <select
          value={brandId}
          onChange={(e) => setBrandId(e.target.value)}
          className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-sm"
        >
          {db.brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Model adı (Örn: F-MAX, Actros MP5)"
          className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-sm"
        />
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#E50914] px-4 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          Model Ekle
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {db.brands.map((b) => {
          const list = db.models.filter((m) => m.brandId === b.id);
          return (
            <div key={b.id} className="rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-sm">
              <h3 className="font-display text-base font-extrabold text-[#101114]">{b.name}</h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {list.map((m) => (
                  <span
                    key={m.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#F5F5F5] px-2.5 py-1 text-xs font-semibold"
                  >
                    {m.name}
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await saveDb((prev) => ({
                          ...prev,
                          models: prev.models.filter((x) => x.id !== m.id),
                        }));
                        if (ok) showToast("Model silindi.");
                      }}
                      className="text-zinc-400 hover:text-[#E50914]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== 5. CATEGORIES ==================== */
function CategoriesPanel({
  db,
  saveDb,
  showToast,
}: {
  db: ReturnType<typeof useSiteData>["db"];
  saveDb: SaveDbFn;
  showToast: ToastFn;
}) {
  const [name, setName] = useState("");
  const [image, setImage] = useState("/images/anl/04-kategoriler/fren-sistemi.webp");

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const item: Category = {
      id: `cat-${Date.now()}`,
      name: name.trim(),
      slug: slugifyTr(name),
      image: image.trim(),
      description: "",
      featured: false,
      order: db.categories.length + 1,
      status: "published",
    };
    const ok = await saveDb((prev) => ({ ...prev, categories: [...prev.categories, item] }));
    if (ok) {
      setName("");
      showToast("Kategori canlıya eklendi.");
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={addCategory}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-sm sm:grid-cols-3"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Yeni kategori adı"
          className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-sm"
        />
        <input
          type="text"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          placeholder="Görsel yolu"
          className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-sm"
        />
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#E50914] px-4 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          Kategori Ekle
        </button>
      </form>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {db.categories.map((c) => (
          <div
            key={c.id}
            className="flex items-center justify-between rounded-2xl border border-[#E4E4E7] bg-white p-3.5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <img src={c.image} alt={c.name} className="h-12 w-12 rounded-lg bg-[#F5F5F5] object-contain p-1" />
              <div>
                <p className="font-bold text-[#101114]">{c.name}</p>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await saveDb((prev) => ({
                      ...prev,
                      categories: prev.categories.map((x) =>
                        x.id === c.id ? { ...x, featured: !x.featured } : x
                      ),
                    }));
                    if (ok) showToast("Kategori canlıda güncellendi.");
                  }}
                  className={`mt-0.5 rounded px-2 py-0.5 text-[10px] font-bold ${
                    c.featured ? "bg-[#E50914]/10 text-[#E50914]" : "bg-zinc-100 text-zinc-500"
                  }`}
                >
                  {c.featured ? "Ana Sayfada Öne Çıkan" : "Standart"}
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                const ok = await saveDb((prev) => ({
                  ...prev,
                  categories: prev.categories.filter((x) => x.id !== c.id),
                }));
                if (ok) showToast("Kategori silindi.");
              }}
              className="rounded-lg p-1.5 text-[#B80000] hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== 6. SLIDERS ==================== */
function SlidersPanel({
  db,
  saveDb,
  showToast,
}: {
  db: ReturnType<typeof useSiteData>["db"];
  saveDb: SaveDbFn;
  showToast: ToastFn;
}) {
  const [slides, setSlides] = useState<HeroSlide[]>(db.slides);

  useEffect(() => setSlides(db.slides), [db.slides]);

  const saveAll = async () => {
    const ok = await saveDb((prev) => ({ ...prev, slides }));
    if (ok) showToast("Slider ayarları canlıya kaydedildi.");
  };

  return (
    <div className="space-y-4">
      {slides.map((s, idx) => (
        <div key={s.id} className="space-y-3 rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-extrabold text-[#E50914]">
              Slider #{idx + 1}
            </span>
            <select
              value={s.status}
              onChange={(e) =>
                setSlides((prev) =>
                  prev.map((x) =>
                    x.id === s.id ? { ...x, status: e.target.value as "published" | "draft" } : x
                  )
                )
              }
              className="rounded-lg border border-[#E4E4E7] px-2.5 py-1 text-xs font-bold"
            >
              <option value="published">Yayında</option>
              <option value="draft">Taslak</option>
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={s.titleLine1}
              onChange={(e) =>
                setSlides((prev) =>
                  prev.map((x) => (x.id === s.id ? { ...x, titleLine1: e.target.value } : x))
                )
              }
              placeholder="Başlık satır 1"
              className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-sm"
            />
            <input
              type="text"
              value={s.titleHighlight}
              onChange={(e) =>
                setSlides((prev) =>
                  prev.map((x) => (x.id === s.id ? { ...x, titleHighlight: e.target.value } : x))
                )
              }
              placeholder="Vurgulu kırmızı başlık"
              className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-sm"
            />
            <input
              type="text"
              value={s.ctaLabel}
              onChange={(e) =>
                setSlides((prev) =>
                  prev.map((x) => (x.id === s.id ? { ...x, ctaLabel: e.target.value } : x))
                )
              }
              placeholder="Buton metni"
              className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-sm"
            />
          </div>
          <input
            type="text"
            value={s.description}
            onChange={(e) =>
              setSlides((prev) =>
                prev.map((x) => (x.id === s.id ? { ...x, description: e.target.value } : x))
              )
            }
            placeholder="Açıklama"
            className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
          />
        </div>
      ))}

      <button
        type="button"
        onClick={saveAll}
        className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-bold text-white"
      >
        <Save className="h-4 w-4" />
        Slider Değişikliklerini Kaydet
      </button>
    </div>
  );
}

/* ==================== 7. MEDIA LIBRARY ==================== */
function MediaPanel({
  db,
  saveDb,
  showToast,
  onAuthError,
}: {
  db: ReturnType<typeof useSiteData>["db"];
  saveDb: SaveDbFn;
  showToast: ToastFn;
  onAuthError: (err: unknown) => boolean;
}) {
  const handleUpload = async (file: File) => {
    try {
      const uploaded = await uploadImageToServer(file);
      const ok = await saveDb((prev) => ({
        ...prev,
        media: [
          {
            id: `media-${Date.now()}`,
            name: uploaded.name,
            url: uploaded.url,
            category: "uploaded",
            createdAt: new Date().toISOString(),
          },
          ...prev.media,
        ],
      }));
      if (ok) showToast("Görsel sunucuya ve medya kütüphanesine eklendi.");
    } catch (err) {
      if (!onAuthError(err)) {
        showToast(err instanceof Error ? err.message : "Görsel yüklenemedi.", "error");
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-sm">
        <p className="text-xs text-zinc-600">
          Kayıtlı kurumsal görseller ve yüklediğiniz ürün fotoğrafları burada saklanır.
        </p>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-xs font-bold text-white">
          <Upload className="h-4 w-4" />
          Görsel Yükle
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUpload(f);
            }}
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {db.media.map((m) => (
          <div
            key={m.id}
            className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-sm"
          >
            <div className="flex aspect-square items-center justify-center bg-[#F5F5F5] p-3">
              <img src={m.url} alt={m.name} className="h-full w-full object-contain" />
            </div>
            <div className="p-2.5">
              <p className="truncate text-xs font-bold text-[#101114]">{m.name}</p>
              <div className="mt-2 flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(m.url);
                    showToast("Görsel yolu kopyalandı.");
                  }}
                  className="rounded bg-[#F5F5F5] px-2 py-1 text-[10px] font-bold hover:bg-zinc-200"
                >
                  Yolu Kopyala
                </button>
                {m.category === "uploaded" && (
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await saveDb((prev) => ({
                        ...prev,
                        media: prev.media.filter((x) => x.id !== m.id),
                      }));
                      if (ok) showToast("Görsel silindi.");
                    }}
                    className="text-[#B80000]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== 8. CONTACT SETTINGS ==================== */
function ContactSettingsPanel({
  db,
  saveDb,
  showToast,
}: {
  db: ReturnType<typeof useSiteData>["db"];
  saveDb: SaveDbFn;
  showToast: ToastFn;
}) {
  const [form, setForm] = useState(db.contact);
  useEffect(() => setForm(db.contact), [db.contact]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await saveDb((prev) => ({ ...prev, contact: form }));
    if (ok) showToast("İletişim bilgileri canlıya kaydedildi.");
  };

  return (
    <form
      onSubmit={handleSave}
      className="max-w-2xl space-y-4 rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-sm"
    >
      <div>
        <label className="mb-1 block text-xs font-bold text-zinc-700">Ticari Unvan</label>
        <input
          type="text"
          value={form.tradeName}
          onChange={(e) => setForm({ ...form, tradeName: e.target.value })}
          className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold text-zinc-700">Telefon Numarası</label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+90 5XX XXX XX XX"
            className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-zinc-700">E-Posta Adresi</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="info@..."
            className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
          />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-bold text-zinc-700">Firma Adresi</label>
        <textarea
          rows={2}
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="w-full rounded-xl border border-[#E4E4E7] p-3 text-sm"
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold text-zinc-700">Çalışma Saatleri</label>
          <input
            type="text"
            value={form.workingHours}
            onChange={(e) => setForm({ ...form, workingHours: e.target.value })}
            placeholder="Örn: Pazartesi - Cumartesi 08:30 - 18:30"
            className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-zinc-700">
            Sahibinden Mağaza Bağlantısı
          </label>
          <input
            type="url"
            value={form.sahibindenStoreUrl}
            onChange={(e) => setForm({ ...form, sahibindenStoreUrl: e.target.value })}
            placeholder="https://..."
            className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
          />
        </div>
      </div>
      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-bold text-white"
      >
        <Save className="h-4 w-4" />
        Kaydet
      </button>
    </form>
  );
}

/* ==================== 9. WHATSAPP SETTINGS ==================== */
function WhatsAppSettingsPanel({
  db,
  saveDb,
  showToast,
}: {
  db: ReturnType<typeof useSiteData>["db"];
  saveDb: SaveDbFn;
  showToast: ToastFn;
}) {
  const [form, setForm] = useState(db.whatsapp);
  useEffect(() => setForm(db.whatsapp), [db.whatsapp]);

  const testUrl = buildWhatsAppUrl(form.number, form.defaultGreeting);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await saveDb((prev) => ({ ...prev, whatsapp: form }));
    if (ok) showToast("WhatsApp ayarları canlıya kaydedildi.");
  };

  return (
    <form
      onSubmit={handleSave}
      className="max-w-2xl space-y-4 rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-sm"
    >
      <div>
        <label className="mb-1 block text-xs font-bold text-zinc-700">
          WhatsApp Numarası (Ülke Koduyla, Sadece Rakam)
        </label>
        <input
          type="text"
          value={form.number}
          onChange={(e) => setForm({ ...form, number: e.target.value })}
          placeholder="Örn: 905XXXXXXXXX (Doğrulanmış numara)"
          className="h-11 w-full rounded-xl border border-[#E4E4E7] px-3.5 text-sm font-semibold"
        />
        <p className="mt-1 text-xs text-zinc-500">
          Boş bırakılırsa sitede hayalî numara kullanılmaz; bunun yerine hazır mesaj önizlemesi
          gösterilir.
        </p>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-zinc-700">
          Varsayılan Karşılama Mesajı
        </label>
        <textarea
          rows={3}
          value={form.defaultGreeting}
          onChange={(e) => setForm({ ...form, defaultGreeting: e.target.value })}
          className="w-full rounded-xl border border-[#E4E4E7] p-3 text-sm"
        />
      </div>

      <label className="flex items-center gap-2 text-sm font-semibold text-zinc-700">
        <input
          type="checkbox"
          checked={form.enabled}
          onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
          className="h-4 w-4 accent-[#25D366]"
        />
        Sabit WhatsApp butonunu tüm sayfalarda göster
      </label>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white"
        >
          <Save className="h-4 w-4" />
          WhatsApp Ayarlarını Kaydet
        </button>

        {testUrl && (
          <a
            href={testUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] px-4 py-2.5 text-xs font-bold text-[#101114]"
          >
            Bağlantıyı Test Et
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </form>
  );
}

/* ==================== 10. FAQS ==================== */
function FaqsPanel({
  db,
  saveDb,
  showToast,
}: {
  db: ReturnType<typeof useSiteData>["db"];
  saveDb: SaveDbFn;
  showToast: ToastFn;
}) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    const item: FaqItem = {
      id: `faq-${Date.now()}`,
      question: question.trim(),
      answer: answer.trim(),
      order: db.faqs.length + 1,
      status: "published",
    };
    const ok = await saveDb((prev) => ({ ...prev, faqs: [...prev.faqs, item] }));
    if (ok) {
      setQuestion("");
      setAnswer("");
      showToast("Soru canlıya eklendi.");
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={addFaq}
        className="space-y-3 rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-sm"
      >
        <input
          type="text"
          required
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Yeni soru"
          className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
        />
        <textarea
          rows={2}
          required
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Cevap metni"
          className="w-full rounded-xl border border-[#E4E4E7] p-3 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#E50914] px-4 py-2 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          SSS Ekle
        </button>
      </form>

      <div className="space-y-3">
        {db.faqs.map((f) => (
          <div
            key={f.id}
            className="flex items-start justify-between gap-4 rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-sm"
          >
            <div>
              <p className="text-sm font-bold text-[#101114]">{f.question}</p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">{f.answer}</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                const ok = await saveDb((prev) => ({
                  ...prev,
                  faqs: prev.faqs.filter((x) => x.id !== f.id),
                }));
                if (ok) showToast("Soru silindi.");
              }}
              className="rounded-lg p-1.5 text-[#B80000] hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== 11. SEO SETTINGS ==================== */
function SeoSettingsPanel({
  db,
  saveDb,
  showToast,
}: {
  db: ReturnType<typeof useSiteData>["db"];
  saveDb: SaveDbFn;
  showToast: ToastFn;
}) {
  const [form, setForm] = useState(db.seo);
  useEffect(() => setForm(db.seo), [db.seo]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await saveDb((prev) => ({ ...prev, seo: form }));
    if (ok) showToast("SEO ayarları canlıya kaydedildi.");
  };

  return (
    <form
      onSubmit={handleSave}
      className="max-w-2xl space-y-4 rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-sm"
    >
      <div>
        <label className="mb-1 block text-xs font-bold text-zinc-700">Site Meta Başlığı</label>
        <input
          type="text"
          value={form.siteTitle}
          onChange={(e) => setForm({ ...form, siteTitle: e.target.value })}
          className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-bold text-zinc-700">Meta Açıklaması</label>
        <textarea
          rows={3}
          value={form.siteDescription}
          onChange={(e) => setForm({ ...form, siteDescription: e.target.value })}
          className="w-full rounded-xl border border-[#E4E4E7] p-3 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-bold text-zinc-700">Anahtar Kelimeler</label>
        <input
          type="text"
          value={form.keywords}
          onChange={(e) => setForm({ ...form, keywords: e.target.value })}
          className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-bold text-zinc-700">Site URL</label>
        <input
          type="url"
          value={form.siteUrl}
          onChange={(e) => setForm({ ...form, siteUrl: e.target.value })}
          className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
        />
      </div>
      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-bold text-white"
      >
        <Save className="h-4 w-4" />
        Kaydet
      </button>
    </form>
  );
}

/* ==================== 12. GENERAL SITE SETTINGS ==================== */
function GeneralSettingsPanel({
  db,
  saveDb,
  showToast,
}: {
  db: ReturnType<typeof useSiteData>["db"];
  saveDb: SaveDbFn;
  showToast: ToastFn;
}) {
  const [form, setForm] = useState(db.general);
  useEffect(() => setForm(db.general), [db.general]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await saveDb((prev) => ({ ...prev, general: form }));
    if (ok) showToast("Site ayarları canlıya kaydedildi.");
  };

  return (
    <form
      onSubmit={handleSave}
      className="max-w-2xl space-y-4 rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-sm"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold text-zinc-700">Marka Adı</label>
          <input
            type="text"
            value={form.brandName}
            onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-zinc-700">Alt Marka Metni</label>
          <input
            type="text"
            value={form.subBrandText}
            onChange={(e) => setForm({ ...form, subBrandText: e.target.value })}
            className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-zinc-700">Hakkımızda Başlığı</label>
        <input
          type="text"
          value={form.aboutHeading}
          onChange={(e) => setForm({ ...form, aboutHeading: e.target.value })}
          className="h-10 w-full rounded-xl border border-[#E4E4E7] px-3 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-zinc-700">Hakkımızda Metni</label>
        <textarea
          rows={3}
          value={form.aboutText}
          onChange={(e) => setForm({ ...form, aboutText: e.target.value })}
          className="w-full rounded-xl border border-[#E4E4E7] p-3 text-sm"
        />
      </div>

      <div className="space-y-2 pt-1">
        <label className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm font-semibold text-amber-950">
          <input
            type="checkbox"
            checked={Boolean(form.maintenanceMode)}
            onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-[#E50914]"
          />
          <span>
            Siteyi beklemeye al (&ldquo;Bu Site Yakında Kullanıma Açılacaktır&rdquo; ekranını göster)
            <span className="mt-0.5 block text-xs font-normal text-amber-800">
              İşaretliyken ziyaretçiler yalnızca yakında açılacak ekranını görür. Yönetim paneli
              (/admin) çalışmaya devam eder.
            </span>
          </span>
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-zinc-700">
          <input
            type="checkbox"
            checked={form.showPricesWhenAvailable}
            onChange={(e) => setForm({ ...form, showPricesWhenAvailable: e.target.checked })}
            className="h-4 w-4 accent-[#E50914]"
          />
          Fiyat girilmiş ürünlerde fiyat alanını göster
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-zinc-700">
          <input
            type="checkbox"
            checked={form.showStockWhenAvailable}
            onChange={(e) => setForm({ ...form, showStockWhenAvailable: e.target.checked })}
            className="h-4 w-4 accent-[#E50914]"
          />
          Stok girilmiş ürünlerde stok bilgisini göster
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-zinc-700">
          <input
            type="checkbox"
            checked={form.splashAnimationEnabled}
            onChange={(e) => setForm({ ...form, splashAnimationEnabled: e.target.checked })}
            className="h-4 w-4 accent-[#E50914]"
          />
          İlk giriş açılış animasyonunu etkinleştir (700 ms, oturumda 1 kez)
        </label>
      </div>

      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-bold text-white"
      >
        <Save className="h-4 w-4" />
        Kaydet
      </button>
    </form>
  );
}
