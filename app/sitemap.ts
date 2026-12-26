import type { MetadataRoute } from "next";
import { headers } from "next/headers";

import { fetchClientList } from "@/lib/backend";
import { ourClients } from "@/lib/clients";
import { INDUSTRY_SLUGS } from "@/lib/industries";
import { SITE_URL } from "@/lib/site";
import { DOMAIN_TO_SLUG } from "@/lib/visitors";

/** Not advertised on the main site, same as on the customers dashboard. */
const HIDDEN_IDS = new Set(["osa"]);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const domain = (await headers()).get("host")?.split(":")[0] ?? "";
    // A client's own domain has a single page.
    if (DOMAIN_TO_SLUG[domain]) return [{ url: `https://${domain}` }];

    // The static list covers the backend being down.
    const clients = (await fetchClientList()) ?? ourClients;
    const languages = { ar: SITE_URL, en: `${SITE_URL}/?lang=en` };

    return [
        { url: SITE_URL, priority: 1, alternates: { languages } },
        { url: `${SITE_URL}/?lang=en`, priority: 0.8, alternates: { languages } },
        { url: `${SITE_URL}/get-qr`, priority: 0.9 },
        { url: `${SITE_URL}/qr-generator`, priority: 0.9 },
        ...INDUSTRY_SLUGS.map((slug) => ({ url: `${SITE_URL}/${slug}`, priority: 0.9 })),
        { url: `${SITE_URL}/mountain`, priority: 0.5 },
        ...clients.filter(({ id }) => !HIDDEN_IDS.has(id)).map(({ id }) => ({ url: `${SITE_URL}/${id}`, priority: 0.6 })),
    ];
}
