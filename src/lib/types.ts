export type PublishStatus = "published" | "draft";

export interface Brand {
  id: string;
  name: string;
  slug: string;
  image: string;
  description: string;
  order: number;
  status: PublishStatus;
}

export interface VehicleModel {
  id: string;
  brandId: string;
  name: string;
  slug: string;
  years?: string;
  status: PublishStatus;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
  description: string;
  featured: boolean;
  order: number;
  status: PublishStatus;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  images: string[];
  brandId: string;
  modelIds: string[];
  categoryId: string;
  oemNumber: string;
  productCode: string;
  description: string;
  technicalNotes?: string;
  price: string; // Empty string = hidden
  stockStatus: string; // Empty string = hidden
  condition?: string; // e.g. "Sıfır", "Orijinal", "Eşdeğer" (optional, only if set)
  compatibilityVerified: boolean; // MUST be true to show "Uyumlu Parça" badge
  isRepresentativeImage?: boolean;
  sahibindenUrl: string; // Optional manual URL
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export interface HeroSlide {
  id: string;
  eyebrow: string;
  titleLine1: string;
  titleHighlight: string;
  description: string;
  ctaLabel: string;
  ctaType: "anchor" | "link" | "whatsapp";
  ctaHref: string;
  desktopImage: string;
  mobileImage: string;
  layoutVariant: "fleet-right" | "original-fleet" | "road-right";
  order: number;
  status: PublishStatus;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  order: number;
  status: PublishStatus;
}

export interface MediaItem {
  id: string;
  name: string;
  url: string;
  category: "logo" | "slider" | "brand" | "category" | "product" | "whatsapp" | "uploaded";
  createdAt: string;
}

export interface ContactSettings {
  tradeName: string;
  phone: string;
  email: string;
  address: string;
  workingHours: string;
  sahibindenStoreUrl: string;
  mapEmbedUrl: string;
}

export interface WhatsAppSettings {
  number: string; // Only digits with country code, e.g. 905XXXXXXXXX. Empty until verified.
  defaultGreeting: string;
  enabled: boolean;
}

export interface SeoSettings {
  siteTitle: string;
  siteDescription: string;
  keywords: string;
  ogImage: string;
  siteUrl: string;
}

export interface SiteGeneralSettings {
  brandName: string;
  subBrandText: string;
  aboutHeading: string;
  aboutText: string;
  showPricesWhenAvailable: boolean;
  showStockWhenAvailable: boolean;
  splashAnimationEnabled: boolean;
  maintenanceMode?: boolean;
}

export interface SiteDatabase {
  version: number;
  updatedAt: string;
  brands: Brand[];
  models: VehicleModel[];
  categories: Category[];
  products: Product[];
  slides: HeroSlide[];
  faqs: FaqItem[];
  media: MediaItem[];
  contact: ContactSettings;
  whatsapp: WhatsAppSettings;
  seo: SeoSettings;
  general: SiteGeneralSettings;
}
