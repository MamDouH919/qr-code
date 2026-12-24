import type { Metadata } from "next";

import IndustryLanding from "@/components/IndustryLanding";
import { fetchClientList } from "@/lib/backend";
import { INDUSTRIES, type IndustrySlug } from "@/lib/industries";
import { SITE_URL } from "@/lib/site";

/** Metadata and server part shared by the per-industry pages (/qr-restaurants, /qr-shops…). */
export function industryMetadata(slug: IndustrySlug): Metadata {
    const { metaTitle: title, metaDescription: description, image } = INDUSTRIES[slug];
    const url = `${SITE_URL}/${slug}`;
    return {
        title,
        description,
        keywords: null,
        alternates: { canonical: url },
        openGraph: { type: "website", url, title, description, siteName: "Mountain QR", locale: "ar_EG", images: [image] },
        twitter: { card: "summary_large_image", title, description, images: [image] },
    };
}

export async function IndustryPage({ slug }: { slug: IndustrySlug }) {
    // No examples when the backend is down; the page leaves the section out.
    const clients = (await fetchClientList()) ?? [];
    return <IndustryLanding slug={slug} examples={clients.filter((c) => c.category === INDUSTRIES[slug].category)} />;
}
