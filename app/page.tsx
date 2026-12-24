import type { Metadata } from "next";
import { headers } from "next/headers";

import HomeLanding from "@/components/HomeLanding";
import type { Lang } from "@/lib/plans";
import { SALES_WHATSAPP, SITE_URL } from "@/lib/site";
import { DOMAIN_TO_SLUG } from "@/lib/visitors";

type Props = { searchParams: Promise<{ lang?: string | string[] }> };

const META: Record<Lang, { title: string; description: string; locale: string }> = {
    ar: {
        title: "QR Code لنشاطك بصفحة احترافية | أول شهر مجاناً",
        description:
            "صفحة موبايل باسم نشاطك وألوانك فيها أرقامك وفروعك وصورك والسوشيال ميديا، وQR Code يوصل عملاءك ليها. للمطاعم والعيادات والمحلات. أول شهر مجاناً.",
        locale: "ar_EG",
    },
    en: {
        title: "QR Code Pages for Your Business | First Month Free",
        description:
            "A mobile page with your name and colors, holding your numbers, branches, photos and social media, and a QR code that opens it. For restaurants, clinics and shops. First month free.",
        locale: "en_US",
    },
};

const pageLang = async (searchParams: Props["searchParams"]): Promise<Lang> =>
    (await searchParams).lang === "en" ? "en" : "ar";

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
    // On a client's own domain the root layout shows that client, with its metadata.
    const domain = (await headers()).get("host")?.split(":")[0] ?? "";
    if (DOMAIN_TO_SLUG[domain]) return {};

    const lang = await pageLang(searchParams);
    const { title, description, locale } = META[lang];
    const english = `${SITE_URL}/?lang=en`;
    const url = lang === "en" ? english : SITE_URL;
    const image = "/mountain/web-app-manifest-512x512.png";

    return {
        title,
        description,
        alternates: { canonical: url, languages: { ar: SITE_URL, en: english, "x-default": SITE_URL } },
        openGraph: { type: "website", url, title, description, siteName: "Mountain QR", locale, images: [{ url: image, width: 512, height: 512, alt: "Mountain QR" }] },
        twitter: { card: "summary", title, description, images: [image] },
    };
}

const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "Organization",
            "@id": `${SITE_URL}/#organization`,
            name: "Mountain",
            url: SITE_URL,
            logo: `${SITE_URL}/mountain/logo.webp`,
            contactPoint: {
                "@type": "ContactPoint",
                contactType: "sales",
                telephone: `+${SALES_WHATSAPP}`,
                availableLanguage: ["ar", "en"],
            },
            sameAs: ["https://www.facebook.com/@m.mountain.agency/", "https://www.instagram.com/mm_adv_agency"],
        },
        {
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            url: SITE_URL,
            name: "Mountain QR",
            inLanguage: ["ar", "en"],
            publisher: { "@id": `${SITE_URL}/#organization` },
        },
    ],
};

export default async function HomePage({ searchParams }: Props) {
    const language = await pageLang(searchParams);
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <HomeLanding key={language} language={language} />
        </>
    );
}
