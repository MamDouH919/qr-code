import { fetchClientList } from "@/lib/backend";
import { isValidSlug } from "@/lib/visitors";

/** Uploaded images live on Cloudflare R2, which sends no CORS headers. */
const isImageHost = (url: URL) => url.protocol === "https:" && url.hostname.endsWith(".r2.dev");

/** A client's logo with CORS allowed, so the dashboard's QR designer can draw it into a code. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const src = isValidSlug(slug) ? (await fetchClientList())?.find((client) => client.id === slug)?.src : undefined;
    if (!src || !URL.canParse(src) || !isImageHost(new URL(src))) return new Response(null, { status: 404 });

    try {
        const image = await fetch(src, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10_000) });
        const type = image.headers.get("content-type") ?? "";
        if (!image.ok || !type.startsWith("image/")) return new Response(null, { status: 502 });
        return new Response(image.body, {
            headers: {
                "Content-Type": type,
                "Access-Control-Allow-Origin": "*",
                "Cache-Control": "public, max-age=300",
                "X-Content-Type-Options": "nosniff",
                "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
            },
        });
    } catch {
        return new Response(null, { status: 502 });
    }
}
