import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { WhatsAppButton } from "@/components/WhatsAppButton";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://achucomputers.vercel.app";
const siteUrl = rawSiteUrl.startsWith("http")
  ? rawSiteUrl
  : `https://${rawSiteUrl}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Achu & Sons Computer Complex | Laptops, Desktops & Hardware JHB",
    template: "%s | Achu & Sons Computer Complex",
  },
  description:
    "Affordable new and Grade-A refurbished laptops, desktops, monitors, POS systems, printers, and components in Marshalltown & Panorama Flea Market, Johannesburg.",
  openGraph: {
    type: "website",
    locale: "en_ZA",
    url: "/",
    siteName: "Achu & Sons Computer Complex",
    title: "Achu & Sons Computer Complex | Laptops, Desktops & Hardware JHB",
    description:
      "Shop tested new & Grade-A refurbished laptops, desktops, monitors, POS printers, and PC parts in Johannesburg.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Achu & Sons Computer Complex",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Achu & Sons Computer Complex | Laptops, Desktops & Hardware JHB",
    description:
      "Affordable new and Grade-A refurbished laptops, desktops, monitors, POS systems, and components in Johannesburg.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <CartProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <WhatsAppButton />
        </CartProvider>
      </body>
    </html>
  );
}