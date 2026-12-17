import type { Metadata } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";
import { SiteDataProvider } from "@/components/SiteDataProvider";
import { SplashLoader } from "@/components/SplashLoader";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { DEFAULT_DATABASE } from "@/lib/default-data";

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

export const metadata: Metadata = {
  metadataBase: new URL(DEFAULT_DATABASE.seo.siteUrl),
  title: {
    default: DEFAULT_DATABASE.seo.siteTitle,
    template: "%s | ANL Otomotiv",
  },
  description: DEFAULT_DATABASE.seo.siteDescription,
  keywords: DEFAULT_DATABASE.seo.keywords,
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
    url: DEFAULT_DATABASE.seo.siteUrl,
    siteName: "ANL Otomotiv",
    title: DEFAULT_DATABASE.seo.siteTitle,
    description: DEFAULT_DATABASE.seo.siteDescription,
    images: [
      {
        url: DEFAULT_DATABASE.seo.ogImage,
        width: 1400,
        height: 467,
        alt: "ANL Otomotiv Ağır Vasıta Yedek Parça",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "AutoPartsStore",
    name: "ANL Otomotiv",
    alternateName: "ANL Otomotiv Truck Spare Parts",
    url: DEFAULT_DATABASE.seo.siteUrl,
    logo: `${DEFAULT_DATABASE.seo.siteUrl}/images/anl/01-logo/anl-otomotiv-logo-seffaf.png`,
    description: DEFAULT_DATABASE.general.aboutText,
  };

  return (
    <html lang="tr" className={`${barlowCondensed.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-white text-[#101114] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <SiteDataProvider>
          <SplashLoader />
          <Header />
          <main className="min-h-[60vh]">{children}</main>
          <Footer />
          <FloatingWhatsApp />
        </SiteDataProvider>
      </body>
    </html>
  );
}
