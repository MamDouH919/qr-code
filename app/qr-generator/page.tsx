import type { Metadata } from "next";

import FreeQrPage from "@/components/FreeQrPage";
import { SITE_URL } from "@/lib/site";

const title = "اعمل QR Code مجاناً باللوجو والألوان | من غير تسجيل";
const description =
    "حوّل أي رابط لـ QR Code مجاناً في ثواني. اختار اللون والشكل، وحط اللوجو في النص، ونزّله PNG أو PDF أو SVG جاهز للطباعة. من غير تسجيل ومن غير تاريخ انتهاء.";
const url = `${SITE_URL}/qr-generator`;
const image = "/mountain/web-app-manifest-512x512.png";

export const metadata: Metadata = {
    title,
    description,
    keywords: null,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title, description, siteName: "Mountain QR", locale: "ar_EG", images: [image] },
    twitter: { card: "summary", title, description, images: [image] },
};

const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "صانع QR Code مجاني",
    url,
    description,
    applicationCategory: "DesignApplication",
    operatingSystem: "Any",
    inLanguage: "ar",
    offers: { "@type": "Offer", price: "0", priceCurrency: "EGP" },
};

export default function Page() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <FreeQrPage />
        </>
    );
}
