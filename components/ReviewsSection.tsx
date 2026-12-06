"use client";

import { useEffect, useState } from "react";
import { Alert, Avatar, Box, Button, CircularProgress, Container, LinearProgress, Paper, Rating, Stack, TextField, Typography, useTheme } from "@mui/material";
import { CheckCircleOutline, StarRounded } from "@mui/icons-material";

export const REVIEWS_ANCHOR = "reviews";

export type ReviewItem = { id: string; name: string; rating: number; comment?: string | null; createdAt: string };
export type ReviewSummary = { average: number; count: number; distribution: number[] };

const PAGE_SIZE = 5;
/** One corner radius for every card in the section (theme units, 2 = 2 x shape.borderRadius). */
const CARD_RADIUS = 2;
const NAME_MAX = 60;
const COMMENT_MAX = 1000;

const TEXT = {
    ar: {
        title: "التقييمات",
        reviews: (n: number) => (n === 1 ? "تقييم واحد" : n === 2 ? "تقييمان" : n <= 10 ? `${n} تقييمات` : `${n} تقييم`),
        formTitle: "قيّم تجربتك",
        yourRating: "تقييمك",
        star: (n: number) => `${n} من 5 نجوم`,
        name: "الاسم",
        comment: "تعليقك (اختياري)",
        submit: "إرسال التقييم",
        ratingRequired: "اختر عدد النجوم",
        nameRequired: "الاسم مطلوب (حرفان على الأقل)",
        thanks: "شكراً على تقييمك!",
        already: "سبق وقيّمت هذه الصفحة",
        tooMany: "طلبات كثيرة، حاول مرة أخرى بعد دقيقة.",
        failed: "تعذر إرسال التقييم، حاول مرة أخرى.",
        empty: "كن أول من يقيّم",
        more: "عرض المزيد",
        loading: "جارٍ التحميل",
    },
    en: {
        title: "Reviews",
        reviews: (n: number) => (n === 1 ? "1 review" : `${n} reviews`),
        formTitle: "Rate your experience",
        yourRating: "Your rating",
        star: (n: number) => `${n} out of 5 stars`,
        name: "Name",
        comment: "Your comment (optional)",
        submit: "Submit review",
        ratingRequired: "Choose a star rating",
        nameRequired: "Name is required (at least 2 characters)",
        thanks: "Thank you for your review!",
        already: "You have already reviewed this page",
        tooMany: "Too many requests, try again in a minute.",
        failed: "Couldn't send your review, please try again.",
        empty: "Be the first to review",
        more: "Show more",
        loading: "Loading",
    },
};

const storageKey = (slug: string) => `reviewed:${slug}`;

function hasReviewed(slug: string): boolean {
    try {
        return window.localStorage.getItem(storageKey(slug)) === "1";
    } catch {
        return false;
    }
}

function markReviewed(slug: string) {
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

/** Small stars + average for the top of the page. Tapping it scrolls to the reviews section. */
export function RatingBadge({ rating }: { rating: ReviewSummary }) {
    const theme = useTheme();
    const language = theme.direction === "rtl" ? "ar" : "en";
    const t = TEXT[language];

    return (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
            <Button
                onClick={() => document.getElementById(REVIEWS_ANCHOR)?.scrollIntoView({ behavior: "smooth", block: "start" })}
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
        </Box>
    );
}

/** Reviews summary, the "rate your experience" form and the list. Renders nothing when the client closed reviews. */
export default function ReviewsSection({
    slug,
    language,
    onSummaryChange,
}: {
    slug: string;
    language: "ar" | "en";
    onSummaryChange?: (summary: ReviewSummary) => void;
}) {
    const t = TEXT[language];
    const [state, setState] = useState<"loading" | "closed" | "open">("loading");
    const [summary, setSummary] = useState<ReviewSummary>({ average: 0, count: 0, distribution: [0, 0, 0, 0, 0] });
    const [items, setItems] = useState<ReviewItem[]>([]);
    const [visible, setVisible] = useState(PAGE_SIZE);
    const [done, setDone] = useState<"thanks" | "already" | null>(null);

    const [rating, setRating] = useState<number | null>(null);
    const [name, setName] = useState("");
    const [comment, setComment] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        if (hasReviewed(slug)) setDone("already");

        fetch(`/api/reviews/${encodeURIComponent(slug)}`)
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (cancelled) return;
                if (!data || data.enabled === false) return setState("closed");
                const next = { average: data.average ?? 0, count: data.count ?? 0, distribution: data.distribution ?? [0, 0, 0, 0, 0] };
                setSummary(next);
                setItems(Array.isArray(data.items) ? data.items : []);
                setState("open");
                onSummaryChange?.(next);
            })
            .catch(() => !cancelled && setState("closed"));

        return () => {
            cancelled = true;
        };
        // onSummaryChange is a state setter from the parent; refetching on identity change would loop.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [slug]);

    if (state !== "open") return null;

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (submitting) return;
        if (!rating) return setError(t.ratingRequired);
        if (name.trim().length < 2) return setError(t.nameRequired);

        setError(null);
        setSubmitting(true);
        try {
            const res = await fetch(`/api/reviews/${encodeURIComponent(slug)}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: name.trim(), rating, comment: comment.trim() || undefined }),
            });

            if (res.status === 409) {
                markReviewed(slug);
                return setDone("already");
            }
            if (res.status === 403) return setState("closed");
            if (res.status === 429) return setError(t.tooMany);
            if (!res.ok) return setError(t.failed);

            const { review } = (await res.json()) as { review: ReviewItem };
            const distribution = [...summary.distribution];
            distribution[review.rating - 1] = (distribution[review.rating - 1] ?? 0) + 1;
            const count = summary.count + 1;
            const next = { count, distribution, average: (summary.average * summary.count + review.rating) / count };

            setSummary(next);
            setItems((current) => [review, ...current]);
            onSummaryChange?.(next);
            markReviewed(slug);
            setDone("thanks");
        } catch {
            setError(t.failed);
        } finally {
            setSubmitting(false);
        }
    };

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

                    {done ? (
                        <Alert icon={<CheckCircleOutline />} severity="success">
                            {done === "thanks" ? t.thanks : t.already}
                        </Alert>
                    ) : (
                        <Box component="form" noValidate onSubmit={submit}>
                            <Stack spacing={2}>
                                <Typography fontWeight={700}>{t.formTitle}</Typography>
                                <Box>
                                    <Typography variant="body2" color="text.secondary" mb={0.5} id="review-rating-label">
                                        {t.yourRating}
                                    </Typography>
                                    <Rating
                                        name="review-rating"
                                        size="large"
                                        value={rating}
                                        onChange={(_, value) => setRating(value)}
                                        getLabelText={t.star}
                                        icon={<StarRounded fontSize="inherit" />}
                                        emptyIcon={<StarRounded fontSize="inherit" style={{ opacity: 0.35 }} />}
                                    />
                                </Box>
                                <TextField
                                    label={t.name}
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    fullWidth
                                    slotProps={{ htmlInput: { maxLength: NAME_MAX } }}
                                />
                                <TextField
                                    label={t.comment}
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    multiline
                                    minRows={3}
                                    fullWidth
                                    helperText={`${comment.length}/${COMMENT_MAX}`}
                                    slotProps={{ htmlInput: { maxLength: COMMENT_MAX } }}
                                />
                                {error && <Alert severity="error">{error}</Alert>}
                                <Button
                                    type="submit"
                                    variant="contained"
                                    size="large"
                                    disabled={submitting}
                                    startIcon={submitting ? <CircularProgress size={18} /> : null}
                                    sx={{ borderRadius: 990, fontWeight: 700, textTransform: "none", color: "#fff" }}
                                >
                                    {t.submit}
                                </Button>
                            </Stack>
                        </Box>
                    )}

                    {summary.count === 0 ? (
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
