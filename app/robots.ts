import type { MetadataRoute } from "next";
import { headers } from "next/headers";

import { SITE_URL } from "@/lib/site";
import { DOMAIN_TO_SLUG } from "@/lib/visitors";

/** Client domains are served by this same app, so each one points at its own sitemap. */
export default async function robots(): Promise<MetadataRoute.Robots> {
    const domain = (await headers()).get("host")?.split(":")[0] ?? "";
    const base = DOMAIN_TO_SLUG[domain] ? `https://${domain}` : SITE_URL;

    // /customers is deliberately not blocked: crawlers have to read it to see its noindex.
    return {
        rules: { userAgent: "*", allow: "/" },
        sitemap: `${base}/sitemap.xml`,
    };
}
