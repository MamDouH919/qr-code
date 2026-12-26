"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { INDUSTRY_SLUGS } from "@/lib/industries";
import { resolveSlug } from "@/lib/visitors";

/**
 * Requests in flight right now, one per slug.
 *
 * Whether a visit counts is decided on the server — the visitor cookie means
 * the same browser is only ever counted once. So the only thing to guard here
 * is *concurrent* requests: React StrictMode mounts effects twice in
 * development, and on a first visit there is no cookie yet, so two overlapping
 * requests would mint two ids and count twice. Later mounts await the first
 * request instead, and the entry is dropped once it settles so a fresh mount
 * always asks for the current number.
 */
function referrerHost(): string | undefined {
    try {
        return document.referrer ? new URL(document.referrer).hostname : undefined;
    } catch {
        return undefined;
    }
}

const inFlight = new Map<string, Promise<number | null>>();

function countVisit(slug: string): Promise<number | null> {
    const pending = inFlight.get(slug);
    if (pending) return pending;

    const request = fetch("/api/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            slug,
            // Where the visit came from: ?src=table-4 on a printed QR, the referring site, the browser language.
            source: new URLSearchParams(window.location.search).get("src") ?? undefined,
            referrer: referrerHost(),
            language: navigator.language,
        }),
    })
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => (data && typeof data.count === "number" ? (data.count as number) : null))
        .catch(() => null /* counting is decoration — never break the page */)
        .finally(() => {
            inFlight.delete(slug);
        });

    inFlight.set(slug, request);
    return request;
}

/** Marketing pages: visits are counted for the dashboard, but the number is not shown to visitors. */
const UNBADGED = new Set([...INDUSTRY_SLUGS, "qr-generator"].map((slug) => `/${slug}`));

/**
 * Records the visit and shows the running visitor count.
 *
 * Mounted once in the root layout: it works out the client slug from the URL
 * (or the custom domain), so new client folders are tracked with no extra
 * wiring. Renders nothing on the marketing pages.
 */
const VisitorCounter = () => {
    const pathname = usePathname();
    const [count, setCount] = useState<number | null>(null);

    useEffect(() => {
        const slug = resolveSlug(window.location.hostname, pathname ?? "/");
        if (!slug) {
            setCount(null);
            return;
        }

        let cancelled = false;

        countVisit(slug).then((value) => {
            if (!cancelled && value !== null) setCount(value);
        });

        return () => {
            cancelled = true;
        };
    }, [pathname]);

    if (count === null || UNBADGED.has(pathname ?? "")) return null;

    return (
        <>
            <style>{`
                @keyframes qr-visitor-fade {
                    from { opacity: 0; transform: translateY(6px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
            `}</style>
            <div
                aria-label={`${count} visitors`}
                style={{
                    position: "fixed",
                    left: 10,
                    top: 10,
                    zIndex: 100,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "7px 12px",
                    borderRadius: 999,
                    direction: "ltr",
                    background: "rgba(17, 17, 17, 0.55)",
                    backdropFilter: "blur(8px)",
                    WebkitBackdropFilter: "blur(8px)",
                    border: "1px solid rgba(255, 255, 255, 0.18)",
                    boxShadow: "0 4px 15px rgba(0, 0, 0, 0.35)",
                    color: "#fff",
                    fontSize: 13,
                    fontWeight: 600,
                    lineHeight: 1,
                    letterSpacing: "0.02em",
                    pointerEvents: "none",
                    animation: "qr-visitor-fade 400ms ease-out",
                }}
            >
                <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                </svg>
                {count.toLocaleString("en-US")}
            </div>
        </>
    );
};

export default VisitorCounter;
