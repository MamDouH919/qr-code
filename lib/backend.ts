import { isValidSlug } from "@/lib/visitors";

/**
 * Client page data as served by qr-backend (GET /public/clients/:slug).
 * Server-side code only — the browser never talks to the backend directly.
 */
export type BackendAd = {
    id: string;
    title: string;
    description: string;
    badge: string;
    image: string;
    /** Non-empty when the ad has a link. The real target is only resolved server-side, by /api/ads/:id/go. */
    ctaLink: string;
    validUntil: string | null;
};

export type BackendBranch = {
    branchName: { ar: string; en: string };
    numbers: { number: string; type: string[] }[];
    location: string;
};

export type BackendPaymentMethod = {
    /** instapay, vodafone_cash, orange_cash, etisalat_cash, we_pay, bank or link. */
    type: string;
    label?: string;
    value: string;
    holder?: string;
    link?: string;
};

export type BackendRating = { average: number; count: number; distribution: number[] };

export type BackendClient = {
    id: string;
    active: boolean;
    name: string;
    subName: string;
    role: string;
    /** Kind of business, chosen in the dashboard. Empty or missing = not chosen. */
    category?: string;
    description: string | { ar?: string; en?: string };
    color: string;
    secondColor: string;
    countryCode: string;
    multiLanguage: boolean;
    socials: { code: string; link: string }[];
    branches: BackendBranch[];
    apps: { ios?: string; android?: string };
    whatsAppGroup: string;
    galleries: { title: string; images: string[] }[];
    images: { logo: string; background: string; profileImage: string };
    ads: BackendAd[];
    /** Missing until the backend that serves it is deployed. */
    paymentMethods?: BackendPaymentMethod[];
    /** Reviews can be switched off per client in the dashboard; a missing flag means open. */
    reviewsEnabled?: boolean;
    rating?: BackendRating | null;
    /** Anything page-specific the dashboard stored under "Advanced". */
    autoReplyWhatsapp?: string;
    [extra: string]: unknown;
};

export const backendUrl = () => (process.env.QR_API_URL ?? "").replace(/\/$/, "");

/** Fetch a page. Returns null when the slug is unknown or inactive; throws if the backend is unreachable. */
export async function fetchClientPage(slug: string): Promise<BackendClient | null> {
    if (!isValidSlug(slug)) return null;
    const base = backendUrl();
    if (!base) throw new Error("QR_API_URL is not set");

    const res = await fetch(`${base}/public/clients/${encodeURIComponent(slug)}`, {
        // Short cache: dashboard edits show up within a minute, and the backend is not hit per visitor.
        next: { revalidate: 30, tags: [`client:${slug}`] },
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Backend responded ${res.status}`);
    return res.json();
}

export type BackendClientSummary = { id: string; name: string; src: string; category?: string };

/** Active clients (name and logo) for the customers strip. Returns null when the backend is unavailable. */
export async function fetchClientList(): Promise<BackendClientSummary[] | null> {
    const base = backendUrl();
    if (!base) return null;

    try {
        const res = await fetch(`${base}/public/clients`, {
            next: { revalidate: 30, tags: ["clients"] },
            signal: AbortSignal.timeout(3000),
        });
        if (!res.ok) return null;
        const data = await res.json();
        // A client without a logo has nothing to show in the strip, and an empty image src is invalid.
        return Array.isArray(data) ? data.filter((client: BackendClientSummary) => !!client.src) : null;
    } catch {
        return null;
    }
}

export type BackendClientStats = {
    id: string;
    name: string;
    src: string;
    total: number;
    /** Visits per day, oldest first, aligned with `days`. */
    byDay: number[];
};

/** Visitor counts for every active client. Returns null when the backend is unavailable. */
export async function fetchClientStats(days: number): Promise<{ days: string[]; clients: BackendClientStats[] } | null> {
    const base = backendUrl();
    if (!base) return null;

    try {
        const res = await fetch(`${base}/public/stats?days=${days}`, {
            // Counts change on every scan.
            cache: "no-store",
            signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) return null;
        const data = await res.json();
        return Array.isArray(data?.clients) && Array.isArray(data?.days) ? data : null;
    } catch {
        return null;
    }
}

/** Review summary for one page. Returns null when reviews are closed or the backend is unavailable. */
export async function fetchClientRating(slug: string): Promise<{ average: number; count: number } | null> {
    const base = backendUrl();
    if (!base || !isValidSlug(slug)) return null;

    try {
        const res = await fetch(`${base}/public/clients/${encodeURIComponent(slug)}/reviews`, {
            cache: "no-store",
            signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (!data || data.enabled === false) return null;
        return { average: Number(data.average) || 0, count: Number(data.count) || 0 };
    } catch {
        return null;
    }
}
