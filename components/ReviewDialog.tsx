"use client";

import { useState } from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogContent,
    IconButton,
    Rating,
    Stack,
    TextField,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import { CheckCircleRounded, Close, StarRounded } from "@mui/icons-material";

import { markReviewed, type ReviewItem } from "@/components/ReviewsSection";

const NAME_MAX = 60;
const COMMENT_MAX = 1000;

const TEXT = {
    ar: {
        title: "قيّم تجربتك",
        subtitle: "رأيك يهمنا ويساعد غيرك، لن يستغرق الأمر سوى دقيقة.",
        hints: ["", "سيئة", "مقبولة", "جيدة", "جيدة جداً", "ممتازة"],
        star: (n: number) => `${n} من 5 نجوم`,
        name: "الاسم",
        comment: "تعليقك (اختياري)",
        submit: "إرسال التقييم",
        close: "إغلاق",
        ratingRequired: "اختر عدد النجوم",
        nameRequired: "الاسم مطلوب (حرفان على الأقل)",
        thanks: "شكراً على تقييمك!",
        thanksText: "تم نشر تقييمك بنجاح.",
        already: "سبق وقيّمت هذه الصفحة",
        alreadyText: "تقييم واحد لكل زائر، شكراً لك.",
        tooMany: "طلبات كثيرة، حاول مرة أخرى بعد دقيقة.",
        failed: "تعذر إرسال التقييم، حاول مرة أخرى.",
        closed: "التقييمات مغلقة حالياً.",
        done: "تم",
    },
    en: {
        title: "Rate your experience",
        subtitle: "Your opinion matters and helps others. It only takes a minute.",
        hints: ["", "Poor", "Fair", "Good", "Very good", "Excellent"],
        star: (n: number) => `${n} out of 5 stars`,
        name: "Name",
        comment: "Your comment (optional)",
        submit: "Submit review",
        close: "Close",
        ratingRequired: "Choose a star rating",
        nameRequired: "Name is required (at least 2 characters)",
        thanks: "Thank you for your review!",
        thanksText: "Your review has been published.",
        already: "You have already reviewed this page",
        alreadyText: "One review per visitor, thank you.",
        tooMany: "Too many requests, try again in a minute.",
        failed: "Couldn't send your review, please try again.",
        closed: "Reviews are closed right now.",
        done: "Done",
    },
};

export type ReviewResult = { status: "created"; review: ReviewItem } | { status: "already" } | { status: "closed" };

/** The "rate us" form in a dialog. Calls onResult once the server accepted, refused (409) or closed (403) the review. */
export default function ReviewDialog({
    open,
    onClose,
    slug,
    language,
    onResult,
}: {
    open: boolean;
    onClose: () => void;
    slug: string;
    language: "ar" | "en";
    onResult: (result: ReviewResult) => void;
}) {
    const t = TEXT[language];
    const theme = useTheme();
    const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

    const [rating, setRating] = useState<number | null>(null);
    const [hover, setHover] = useState(-1);
    const [name, setName] = useState("");
    const [comment, setComment] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [done, setDone] = useState<"thanks" | "already" | "closed" | null>(null);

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
                setDone("already");
                return onResult({ status: "already" });
            }
            if (res.status === 403) {
                setDone("closed");
                return onResult({ status: "closed" });
            }
            if (res.status === 429) return setError(t.tooMany);
            if (!res.ok) return setError(t.failed);

            const { review } = (await res.json()) as { review: ReviewItem };
            markReviewed(slug);
            setDone("thanks");
            onResult({ status: "created", review });
        } catch {
            setError(t.failed);
        } finally {
            setSubmitting(false);
        }
    };

    const shownStars = hover !== -1 ? hover : (rating ?? 0);

    return (
        <Dialog
            open={open}
            onClose={submitting ? undefined : onClose}
            fullScreen={fullScreen}
            fullWidth
            maxWidth="xs"
            aria-labelledby="review-dialog-title"
            slotProps={{ paper: { sx: { borderRadius: fullScreen ? 0 : 3, backgroundImage: "none" } } }}
        >
            <IconButton aria-label={t.close} onClick={onClose} disabled={submitting} sx={{ position: "absolute", top: 8, insetInlineEnd: 8 }}>
                <Close />
            </IconButton>

            <DialogContent sx={{ pt: 5, pb: 3, px: { xs: 2.5, sm: 3 }, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                {done ? (
                    <Stack alignItems="center" spacing={1.5} textAlign="center" py={3}>
                        <CheckCircleRounded color={done === "closed" ? "disabled" : "success"} sx={{ fontSize: 72 }} />
                        <Typography variant="h6" fontWeight={700}>
                            {done === "thanks" ? t.thanks : done === "already" ? t.already : t.closed}
                        </Typography>
                        {done !== "closed" && <Typography color="text.secondary">{done === "thanks" ? t.thanksText : t.alreadyText}</Typography>}
                        <Button variant="contained" onClick={onClose} sx={{ mt: 2, borderRadius: 990, px: 5, fontWeight: 700, color: "#fff" }}>
                            {t.done}
                        </Button>
                    </Stack>
                ) : (
                    <Box component="form" noValidate onSubmit={submit}>
                        <Stack spacing={2.5}>
                            <Stack alignItems="center" spacing={0.5} textAlign="center">
                                <Typography id="review-dialog-title" variant="h6" component="h2" fontWeight={800}>
                                    {t.title}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {t.subtitle}
                                </Typography>
                            </Stack>

                            <Stack alignItems="center" spacing={0.5}>
                                <Rating
                                    name="review-rating"
                                    value={rating}
                                    onChange={(_, value) => {
                                        setRating(value);
                                        setError(null);
                                    }}
                                    onChangeActive={(_, value) => setHover(value)}
                                    getLabelText={t.star}
                                    icon={<StarRounded fontSize="inherit" />}
                                    emptyIcon={<StarRounded fontSize="inherit" style={{ opacity: 0.3 }} />}
                                    sx={{ fontSize: 48 }}
                                />
                                <Typography fontWeight={700} color={shownStars ? "warning.main" : "text.disabled"} minHeight={24}>
                                    {t.hints[shownStars]}
                                </Typography>
                            </Stack>

                            <TextField
                                label={t.name}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                fullWidth
                                autoComplete="name"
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
                                startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : null}
                                sx={{ borderRadius: 990, fontWeight: 700, textTransform: "none", color: "#fff", py: 1.25 }}
                            >
                                {t.submit}
                            </Button>
                        </Stack>
                    </Box>
                )}
            </DialogContent>
        </Dialog>
    );
}
