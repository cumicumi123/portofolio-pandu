import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import "./globals.css";
import CustomCursor from "@/components/CustomCursor";
import SiteBackdrop from "@/components/SiteBackdrop";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { site } from "@/data/site";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const body = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const title = "Pandu Akmal Fauzan — Jaringan, Keamanan Siber, IoT, Machine Learning";
const description =
  "Portofolio Pandu Akmal Fauzan, mahasiswa TRK Sekolah Vokasi IPB. Proyek di bidang jaringan, keamanan siber, IoT, dan machine learning.";

const emailLink = site.contact.links.find((l) => l.href.startsWith("mailto:"));
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  jobTitle: "Mahasiswa TRK, Sekolah Vokasi IPB",
  knowsAbout: [...site.focus],
  email: emailLink ? emailLink.href.replace(/^mailto:/, "") : undefined,
  sameAs: site.contact.links
    .filter((l) => l.href.startsWith("http"))
    .map((l) => l.href),
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: title,
    template: "%s — Pandu Akmal Fauzan",
  },
  description,
  keywords: [
    "Pandu Akmal Fauzan",
    "Portofolio",
    "TRK",
    "Sekolah Vokasi IPB",
    "Jaringan",
    "Keamanan Siber",
    "IoT",
    "Machine Learning",
  ],
  authors: [{ name: site.name }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: site.name,
    title,
    description,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Pandu Akmal Fauzan — Portofolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#07100f",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable}`}>
      <body>
        <a href="#konten" className="skip-link">
          Lewati ke konten utama
        </a>
        <CustomCursor />
        <SiteBackdrop />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <Navbar />
        <div className="relative z-10">
          {children}
          <Footer />
        </div>
      </body>
    </html>
  );
}
