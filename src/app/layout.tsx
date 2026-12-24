import type { Metadata } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";
import { SiteDataProvider } from "@/components/SiteDataProvider";
import { SplashLoader } from "@/components/SplashLoader";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { ComingSoonGate } from "@/components/ComingSoonGate";
import { getServerSiteDatabase } from "@/lib/server-store";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700", "800"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const db = await getServerSiteDatabase();
  const baseUrl = (() => {
    try {
      return new URL(db.seo.siteUrl || "https://anlotomotivyedekparca.com");
    } catch {
      return new URL("https://anlotomotivyedekparca.com");
    }
  })();

  return {
    metadataBase: baseUrl,
    title: {
      default: db.seo.siteTitle,
      template: `%s | ${db.general.brandName || "ANL Otomotiv"}`,
    },
    description: db.seo.siteDescription,
    keywords: db.seo.keywords,
    icons: {
      icon: [
        { url: "/favicon.png", sizes: "64x64", type: "image/png" },
        { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: "/icon-512.png",
    },
    openGraph: {
      type: "website",
      locale: "tr_TR",
      url: baseUrl.toString(),
      siteName: db.general.brandName || "ANL Otomotiv",
      title: db.seo.siteTitle,
      description: db.seo.siteDescription,
      images: [
        {
          url: db.seo.ogImage,
          width: 1400,
          height: 467,
          alt: `${db.general.brandName || "ANL Otomotiv"} Ağır Vasıta Yedek Parça`,
        },
      ],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialDb = await getServerSiteDatabase();
  const siteUrl = (initialDb.seo.siteUrl || "https://anlotomotivyedekparca.com").replace(/\/$/, "");

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "AutoPartsStore",
    name: initialDb.general.brandName || "ANL Otomotiv",
    alternateName: `${initialDb.general.brandName || "ANL Otomotiv"} ${initialDb.general.subBrandText || "Truck Spare Parts"}`,
    url: siteUrl,
    logo: `${siteUrl}/images/anl/01-logo/anl-otomotiv-logo-seffaf.png`,
    description: initialDb.general.aboutText,
    ...(initialDb.contact.phone ? { telephone: initialDb.contact.phone } : {}),
  };

  return (
    <html lang="tr" className={`${barlowCondensed.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-white text-[#101114] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <SiteDataProvider initialData={initialDb}>
          <ComingSoonGate>
            <SplashLoader />
            <Header />
            <main className="min-h-[60vh]">{children}</main>
            <Footer />
            <FloatingWhatsApp />
          </ComingSoonGate>
        </SiteDataProvider>
      </body>
    </html>
  );
}
