"use client";

import { useEffect, useState } from "react";
import { Alert, Avatar, Box, Button, Container, LinearProgress, Paper, Rating, Stack, Typography } from "@mui/material";
import { CheckCircleOutline, CheckCircleRounded, StarRounded } from "@mui/icons-material";

export const REVIEWS_ANCHOR = "reviews";

export type ReviewItem = { id: string; name: string; rating: number; comment?: string | null; createdAt: string };
export type ReviewSummary = { average: number; count: number; distribution: number[] };

const PAGE_SIZE = 5;
/** One corner radius for every card in the section (theme units, 2 = 2 x shape.borderRadius). */
const CARD_RADIUS = 2;

const TEXT = {
    ar: {
        title: "التقييمات",
        reviews: (n: number) => (n === 1 ? "تقييم واحد" : n === 2 ? "تقييمان" : n <= 10 ? `${n} تقييمات` : `${n} تقييم`),
        star: (n: number) => `${n} من 5 نجوم`,
        rateUs: "قيّمنا",
        rateFirst: "كن أول من يقيّمنا",
        rateCta: "قيّم تجربتك",
        reviewed: "شكراً لتقييمك",
        already: "سبق وقيّمت هذه الصفحة، شكراً لك!",
        empty: "كن أول من يقيّم",
        more: "عرض المزيد",
        loading: "جارٍ التحميل",
    },
    en: {
        title: "Reviews",
        reviews: (n: number) => (n === 1 ? "1 review" : `${n} reviews`),
        star: (n: number) => `${n} out of 5 stars`,
        rateUs: "Rate us",
        rateFirst: "Be the first to rate us",
        rateCta: "Rate your experience",
        reviewed: "Thanks for your review",
        already: "You have already reviewed this page, thank you!",
        empty: "Be the first to review",
        more: "Show more",
        loading: "Loading",
    },
};

const storageKey = (slug: string) => `reviewed:${slug}`;

export function hasReviewed(slug: string): boolean {
    try {
        return window.localStorage.getItem(storageKey(slug)) === "1";
    } catch {
        return false;
    }
}

export function markReviewed(slug: string) {
    try {
        window.localStorage.setItem(storageKey(slug), "1");
    } catch {
        // Storage can be blocked; the server still refuses a second review.
    }
}

/** 4.3 -> 4.5, so half stars read naturally. */
const roundToHalf = (value: number) => Math.round(value * 2) / 2;

function relativeTime(iso: string, language: "ar" | "en"): string {
    const then = new Date(iso).getTime();
    if (Number.isNaN(then)) return "";
    const seconds = Math.round((then - Date.now()) / 1000);
    const rtf = new Intl.RelativeTimeFormat(language, { numeric: "auto" });
    const units: [Intl.RelativeTimeFormatUnit, number][] = [
        ["year", 31536000],
        ["month", 2592000],
        ["week", 604800],
        ["day", 86400],
        ["hour", 3600],
        ["minute", 60],
    ];
    for (const [unit, size] of units) {
        if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
    }
    return rtf.format(0, "second");
}

const scrollToReviews = () => document.getElementById(REVIEWS_ANCHOR)?.scrollIntoView({ behavior: "smooth", block: "start" });

/**
 * Sits under the page name: the average (tap to jump to the reviews) and a clear "Rate us" button.
 * Once this visitor has reviewed, the button turns into a small thank-you.
 */
export function RatingHeader({
    rating,
    reviewed,
    language,
    onRate,
}: {
    rating: ReviewSummary | null;
    reviewed: boolean;
    language: "ar" | "en";
    onRate: () => void;
}) {
    const t = TEXT[language];
    const hasReviews = !!rating && rating.count > 0;

    return (
        <Stack direction="row" spacing={1} justifyContent="center" alignItems="center" flexWrap="wrap" useFlexGap mt={1} px={2}>
            {hasReviews && (
                <Button
                    onClick={scrollToReviews}
                    aria-label={`${rating.average.toFixed(1)} - ${t.reviews(rating.count)}`}
                    sx={{ gap: 0.75, borderRadius: 990, px: 1.5, py: 0.5, textTransform: "none", color: "text.primary", bgcolor: "action.hover" }}
                >
                    <Rating value={roundToHalf(rating.average)} precision={0.5} readOnly size="small" />
                    <Typography component="span" fontWeight={700} fontSize={14}>
                        {rating.average.toFixed(1)}
                    </Typography>
                    <Typography component="span" color="text.secondary" fontSize={13}>
                        ({rating.count})
                    </Typography>
                </Button>
            )}
            {reviewed ? (
                <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: "success.main", px: 1 }}>
                    <CheckCircleRounded fontSize="small" />
                    <Typography fontSize={13} fontWeight={600}>
                        {t.reviewed}
                    </Typography>
                </Stack>
            ) : (
                <Button
                    variant="contained"
                    onClick={onRate}
                    startIcon={<StarRounded />}
                    sx={{
                        borderRadius: 990,
                        px: 2.25,
                        py: 0.6,
                        fontWeight: 700,
                        textTransform: "none",
                        color: "#fff",
                        boxShadow: 3,
                        "& .MuiButton-startIcon": { color: "#FFC107" },
                        "@keyframes rate-pulse": {
                            "0%": { boxShadow: "0 0 0 0 rgba(255, 193, 7, 0.55)" },
                            "70%": { boxShadow: "0 0 0 10px rgba(255, 193, 7, 0)" },
                            "100%": { boxShadow: "0 0 0 0 rgba(255, 193, 7, 0)" },
                        },
                        animation: "rate-pulse 2s ease-out 1s 3",
                        "@media (prefers-reduced-motion: reduce)": { animation: "none" },
                    }}
                >
                    {hasReviews ? t.rateUs : t.rateFirst}
                </Button>
            )}
        </Stack>
    );
}

/**
 * Reviews summary and list. The form lives in ReviewDialog; this section only opens it.
 * Reports what it loaded through onLoad (null when the client closed reviews) and renders nothing then.
 */
export default function ReviewsSection({
    slug,
    language,
    summary,
    reviewed,
    ownReview,
    onLoad,
    onRate,
}: {
    slug: string;
    language: "ar" | "en";
    summary: ReviewSummary | null;
    reviewed: boolean;
    /** A review this visitor just sent, shown first without refetching. */
    ownReview: ReviewItem | null;
    onLoad: (summary: ReviewSummary | null) => void;
    onRate: () => void;
}) {
    const t = TEXT[language];
    const [state, setState] = useState<"loading" | "closed" | "open">("loading");
    const [loaded, setLoaded] = useState<ReviewItem[]>([]);
    const [visible, setVisible] = useState(PAGE_SIZE);

    useEffect(() => {
        let cancelled = false;
        fetch(`/api/reviews/${encodeURIComponent(slug)}`)
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (cancelled) return;
                if (!data || data.enabled === false) {
                    setState("closed");
                    return onLoad(null);
                }
                setLoaded(Array.isArray(data.items) ? data.items : []);
                setState("open");
                onLoad({ average: data.average ?? 0, count: data.count ?? 0, distribution: data.distribution ?? [0, 0, 0, 0, 0] });
            })
            .catch(() => {
                if (cancelled) return;
                setState("closed");
                onLoad(null);
            });

        return () => {
            cancelled = true;
        };
        // onLoad is a stable setter-style callback from the parent; refetching on identity change would loop.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [slug]);

    if (state !== "open" || !summary) return null;

    const items = ownReview ? [ownReview, ...loaded.filter((r) => r.id !== ownReview.id)] : loaded;

    return (
        <Container id={REVIEWS_ANCHOR} sx={{ scrollMarginTop: 16 }}>
            <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: CARD_RADIUS }}>
                <Stack spacing={3}>
                    <Typography variant="h6" component="h2" fontWeight={700}>
                        {t.title}
                    </Typography>

                    {summary.count > 0 && (
                        <Stack direction="row" spacing={3} alignItems="center">
                            <Stack alignItems="center" spacing={0.5} sx={{ minWidth: 96 }}>
                                <Typography fontSize={44} fontWeight={800} lineHeight={1}>
                                    {summary.average.toFixed(1)}
                                </Typography>
                                <Rating value={roundToHalf(summary.average)} precision={0.5} readOnly size="small" />
                                <Typography variant="caption" color="text.secondary">
                                    {t.reviews(summary.count)}
                                </Typography>
                            </Stack>
                            <Stack spacing={0.5} flex={1}>
                                {[5, 4, 3, 2, 1].map((star) => {
                                    const n = summary.distribution[star - 1] ?? 0;
                                    return (
                                        <Stack key={star} direction="row" spacing={1} alignItems="center">
                                            <Typography variant="caption" sx={{ width: 12, textAlign: "center" }}>
                                                {star}
                                            </Typography>
                                            <LinearProgress
                                                variant="determinate"
                                                value={(n / summary.count) * 100}
                                                aria-label={`${t.star(star)}: ${n}`}
                                                sx={{ flex: 1, height: 8, borderRadius: 4 }}
                                            />
                                        </Stack>
                                    );
                                })}
                            </Stack>
                        </Stack>
                    )}

                    {reviewed ? (
                        <Alert icon={<CheckCircleOutline />} severity="success">
                            {t.already}
                        </Alert>
                    ) : (
                        <Button
                            variant="contained"
                            size="large"
                            onClick={onRate}
                            startIcon={<StarRounded sx={{ color: "#FFC107" }} />}
                            sx={{ borderRadius: 990, fontWeight: 700, textTransform: "none", color: "#fff" }}
                        >
                            {summary.count === 0 ? t.rateFirst : t.rateCta}
                        </Button>
                    )}

                    {items.length === 0 ? (
                        <Typography color="text.secondary" textAlign="center" py={1}>
                            {t.empty}
                        </Typography>
                    ) : (
                        <Stack spacing={2}>
                            {items.slice(0, visible).map((review) => (
                                <Paper key={review.id} variant="outlined" sx={{ display: "flex", gap: 1.5, alignItems: "flex-start", p: 1.5, borderRadius: CARD_RADIUS }}>
                                    <Avatar sx={{ bgcolor: "primary.main", color: "#fff", width: 40, height: 40 }}>
                                        {Array.from(review.name.trim())[0]?.toUpperCase()}
                                    </Avatar>
                                    <Box flex={1} minWidth={0}>
                                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                                            <Typography fontWeight={700}>{review.name}</Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {relativeTime(review.createdAt, language)}
                                            </Typography>
                                        </Stack>
                                        <Rating value={review.rating} readOnly size="small" />
                                        {review.comment && (
                                            <Typography variant="body2" mt={0.5} sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                                                {review.comment}
                                            </Typography>
                                        )}
                                    </Box>
                                </Paper>
                            ))}
                            {visible < items.length && (
                                <Button onClick={() => setVisible((v) => v + PAGE_SIZE)} sx={{ textTransform: "none", alignSelf: "center" }}>
                                    {t.more}
                                </Button>
                            )}
                        </Stack>
                    )}
                </Stack>
            </Paper>
        </Container>
    );
}
