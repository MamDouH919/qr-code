import { NextRequest, NextResponse } from "next/server";

import { backendUrl } from "@/lib/backend";
import { readVisitorId, setVisitorCookie } from "@/lib/visitor-id";
import { isValidSlug } from "@/lib/visitors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

const VISITOR_ID = /^[A-Za-z0-9_-]{8,64}$/;

/** Reviews for a page. Never throws: a backend that is down looks the same as "reviews closed". */
export async function GET(_request: NextRequest, { params }: Params) {
    const { slug } = await params;
    if (!isValidSlug(slug)) return NextResponse.json({ error: "invalid slug" }, { status: 400 });

    try {
        const res = await fetch(`${backendUrl()}/public/clients/${encodeURIComponent(slug)}/reviews`, {
            cache: "no-store",
            signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) return NextResponse.json({ error: "unavailable" }, { status: 502 });
        return NextResponse.json(await res.json());
    } catch {
        return NextResponse.json({ error: "unavailable" }, { status: 502 });
    }
}

/**
 * Submit a review. The visitor id is the httpOnly cookie /api/visit already sets, so the
 * browser never has to know it; if the cookie is missing a fresh one is minted and set.
 */
export async function POST(request: NextRequest, { params }: Params) {
    const { slug } = await params;
    if (!isValidSlug(slug)) return NextResponse.json({ error: "invalid slug" }, { status: 400 });

    let body: { name?: unknown; rating?: unknown; comment?: unknown };
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "invalid body" }, { status: 400 });
    }

    let { visitorId } = readVisitorId(request);
    if (!VISITOR_ID.test(visitorId)) visitorId = crypto.randomUUID();

    const comment = typeof body.comment === "string" ? body.comment.trim() : "";
    const payload = {
        name: typeof body.name === "string" ? body.name.trim() : body.name,
        rating: body.rating,
        ...(comment ? { comment } : {}),
        visitorId,
    };

    let response: NextResponse;
    try {
        const res = await fetch(`${backendUrl()}/public/clients/${encodeURIComponent(slug)}/reviews`, {
            method: "POST",
            // The backend ignores bots, so it needs the visitor's own user agent.
            headers: { "Content-Type": "application/json", "User-Agent": request.headers.get("user-agent") ?? "" },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(8000),
        });
        const data = await res.json().catch(() => ({}));
        response = NextResponse.json(data, { status: res.status });
    } catch {
        response = NextResponse.json({ error: "unavailable" }, { status: 502 });
    }

    setVisitorCookie(response, visitorId);
    return response;
}
