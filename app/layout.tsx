import type React from "react"
import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import "./globals.css"
import { Cairo } from "next/font/google"
import "swiper/css";
import "swiper/css/navigation";
import "@fancyapps/ui/dist/fancybox/fancybox.css";
import { headers } from "next/headers"
import VisitorCounter from "@/components/VisitorCounter"
import ArabClinicLayout from "@/domains/ArabClinic"
import { ArabClinicMetaData } from "./ــ(clients)/arab-clinic/layout"
import DrCoffeeLayout from "@/domains/DrCoffee"
import { DrCoffeeMetaData } from "./ــ(clients)/dr-coffee/layout"
import { OSAMetaData } from "./ــ(clients)/osa/layout"
import OSALayout from "@/domains/OSA"
import { SITE_URL } from "@/lib/site"

const cairo = Cairo({
  weight: ["600", "700", "800"],
  subsets: ["latin"],
  display: 'swap'
});

const siteName = 'QR Code Generator';
const siteTitle = 'Custom QR | Digital Business Cards';
const siteDescription = 'Generate custom QR codes linked to personalized client pages. Perfect for businesses, restaurants, and individuals. Create digital business cards with QR codes instantly.';
const siteKeywords = 'QR Code Generator, Custom QR for business, Digital business card QR, QR for shops and restaurants, personalized QR codes, client pages, QR code maker, free QR generator, business QR codes, restaurant QR menu';
const ogImage = `/mountain/logo.webp`; // Update with your OG image path

export async function generateMetadata(): Promise<Metadata> {
  const host = (await headers()).get("host")
  const domain = host?.split(":")[0];

  // ❌ No metadata for other domains
  if (domain === "qr.arabclinic.net") {
    return { ...ArabClinicMetaData, alternates: { canonical: `https://${domain}` } };
  }
  if (domain === "dr-coffee.softwave.site") {
    return { ...DrCoffeeMetaData, alternates: { canonical: `https://${domain}` } };
  }
  if (domain === "qr.osaoptics.com") {
    return { ...OSAMetaData, alternates: { canonical: `https://${domain}` } };
  }

  return {
    metadataBase: new URL(SITE_URL),
    title: siteTitle,
    description: siteDescription,
    keywords: siteKeywords,
    authors: [{ name: siteName }],
    creator: siteName,
    publisher: siteName,
    generator: "mountain-egy.site",
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    // No canonical here: every page inherits this object, so each page sets its own.
    openGraph: {
      type: 'website',
      title: siteTitle,
      description: siteDescription,
      siteName: siteName,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: siteName,
        },
      ],
      locale: 'ar-EG',
    },
    twitter: {
      card: 'summary_large_image',
      title: siteTitle,
      description: siteDescription,
      images: [ogImage],
    },
    icons: {
      icon: [
        { url: '/mountain/favicon.ico' },
        { url: '/mountain/icon0.svg', sizes: '16x16', type: 'image/png' },
        { url: '/mountain/icon1.png', sizes: '32x32', type: 'image/png' },
      ],
      apple: '/mountain/apple-icon.png',
      other: [
        {
          rel: 'mask-icon',
          url: '/safari-pinned-tab.svg',
        },
      ],
    },
    manifest: '/mountain/manifest.json',
    other: {
      'language': 'English',
      'revisit-after': '7 days',
      'rating': 'general',
    },
    category: 'technology',
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const host = (await headers()).get("host");
  const domain = host?.split(":")[0];

  if (domain === "qr.arabclinic.net") {
    return <ArabClinicLayout />
  }

  if (domain === "dr-coffee.softwave.site") {
    return <DrCoffeeLayout />
  }

  if (domain === "qr.osaoptics.com") {
    return <OSALayout />
  }

  return (
    <html lang="en">
      <head>
        {/* Additional SEO Meta Tags */}
        <meta name="theme-color" content="#000000" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className={cairo.className}>
        <Suspense fallback={null}>
          {children}
        </Suspense>
        <VisitorCounter />
        <Analytics />
      </body>
    </html>
  )
}