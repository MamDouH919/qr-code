"use client";

import { useEffect, useMemo, useState } from "react";
import { createTheme, ThemeProvider, useTheme } from "@mui/material/styles";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Container,
    Dialog,
    DialogContent,
    DialogTitle,
    FormHelperText,
    IconButton,
    Rating,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import { CheckCircleOutline, Close, StarRounded } from "@mui/icons-material";
import { Controller, useForm } from "react-hook-form";

type ReviewValues = { name: string; content: string; rate: number | null };

const STORAGE_KEY = "testimonialPrompt";
const REMIND_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

const TEXT = {
    ar: {
        title: "قيّم تجربتك معنا",
        intro: "رأيك يهمنا! اختار عدد النجوم اللي يعبّر عن رضاك عن زيارتك لأراب كلينك، ولو حابب اكتب لنا كلمتين. مش هياخد منك أكتر من دقيقة.",
        name: "الاسم",
        rateQuestion: "إيه مدى رضاك عن زيارتك لنا؟",
        rateHint: "اضغط على النجوم: نجمة واحدة = غير راضٍ تماماً، و5 نجوم = راضٍ جداً.",
        rateLabels: ["سيئ", "مقبول", "جيد", "جيد جداً", "ممتاز"],
        chooseRate: "من فضلك اختار عدد النجوم",
        comment: "تعليقك (اختياري)",
        commentPlaceholder: "احكي لنا عن تجربتك: الاستقبال، الطبيب، الخدمة...",
        send: "إرسال التقييم",
        close: "إغلاق",
        required: "هذا الحقل مطلوب",
        failed: "تعذر إرسال تقييمك، برجاء المحاولة مرة أخرى.",
        thanks: "شكراً على ملاحظاتك!",
        thanksText: "تم إرسال تقييمك وهيظهر على الموقع بعد المراجعة.",
    },
    en: {
        title: "Rate Your Experience",
        intro: "Your opinion matters! Pick the number of stars that shows how satisfied you were with your visit to Arab Clinic, and add a few words if you like. It only takes a minute.",
        name: "Name",
        rateQuestion: "How satisfied were you with your visit?",
        rateHint: "Tap the stars: 1 star = very unsatisfied, 5 stars = very satisfied.",
        rateLabels: ["Poor", "Fair", "Good", "Very good", "Excellent"],
        chooseRate: "Please choose a number of stars",
        comment: "Your comment (optional)",
        commentPlaceholder: "Tell us about your experience: reception, doctor, service...",
        send: "Send review",
        close: "Close",
        required: "This field is required",
        failed: "We couldn't send your review. Please try again.",
        thanks: "Thank you for your feedback!",
        thanksText: "Your review has been sent and will appear on the website after review.",
    },
};

/** First visit: open. Dismissed: open again after 7 days. Submitted: never again. */
function shouldOpen(): boolean {
    try {
        const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
        if (!saved) return true;
        return saved.status !== "submitted" && Date.now() - saved.at >= REMIND_AFTER_MS;
    } catch {
        return true;
    }
}

function remember(status: "dismissed" | "submitted") {
    try {
        // Closing the dialog after a review was sent must not bring the popup back.
        const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
        if (status === "dismissed" && saved?.status === "submitted") return;
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ status, at: Date.now() }));
    } catch {
        // Storage can be blocked; the dialog just opens again on the next visit.
    }
}

const fieldSx = { "& .MuiOutlinedInput-root": { borderRadius: "24px" } };

export default function ArabClinicReviewDialog({ language }: { language: "ar" | "en" }) {
    const t = TEXT[language];
    const page = useTheme();
    // The landing pages are dark; this dialog is white and keeps the client's colour and font.
    const theme = useMemo(
        () => ({
            ...createTheme({
                direction: page.direction,
                palette: { mode: "light", primary: { main: page.palette.primary.main } },
                typography: { fontFamily: page.typography.fontFamily, button: { textTransform: "none" } },
            }),
            vars: undefined,
        }),
        [page],
    );
    const [open, setOpen] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [failed, setFailed] = useState(false);
    const [hoverRate, setHoverRate] = useState(-1);

    const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ReviewValues>({
        defaultValues: { name: "", content: "", rate: null },
    });

    useEffect(() => {
        // In an effect because localStorage only exists in the browser.
        if (shouldOpen()) setOpen(true);
    }, []);

    const handleOpen = () => {
        // After a sent review, start a fresh form instead of showing the thank-you screen again.
        if (submitted) {
            reset();
            setSubmitted(false);
        }
        setFailed(false);
        setOpen(true);
    };

    const handleClose = () => {
        remember("dismissed");
        setOpen(false);
    };

    const onSubmit = async (values: ReviewValues) => {
        setFailed(false);
        try {
            const res = await fetch("/api/arab-clinic/testimonials", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...values, lang: language }),
            });
            if (!res.ok) throw new Error(`status ${res.status}`);
            remember("submitted");
            setSubmitted(true);
        } catch {
            setFailed(true);
        }
    };

    const requiredText = (value: string) => !!value.trim() || t.required;

    return (
        <>
            <Box>
                <Container>
                    <Button
                        variant="contained"
                        size="large"
                        fullWidth
                        startIcon={<StarRounded />}
                        onClick={handleOpen}
                        sx={{ minHeight: 56, borderRadius: 990, fontWeight: 700, textTransform: "none", color: "#fff" }}
                    >
                        {t.title}
                    </Button>
                </Container>
            </Box>
            <ThemeProvider theme={theme}>
                <Dialog
                    open={open}
                    onClose={handleClose}
                    maxWidth="sm"
                    fullWidth
                    slotProps={{ paper: { sx: { borderRadius: "24px" } } }}
                >
                    <DialogTitle component="div">
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                            <Typography variant="h6" component="h2" fontWeight={700}>
                                {t.title}
                            </Typography>
                            <IconButton onClick={handleClose} size="small" aria-label={t.close}>
                                <Close />
                            </IconButton>
                        </Stack>
                    </DialogTitle>

                    <DialogContent>
                        {submitted ? (
                            <Stack alignItems="center" spacing={2} py={4}>
                                <CheckCircleOutline sx={{ fontSize: 64, color: "success.main" }} />
                                <Typography variant="h6" component="p" fontWeight={700} textAlign="center">
                                    {t.thanks}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" textAlign="center">
                                    {t.thanksText}
                                </Typography>
                                <Button variant="contained" onClick={handleClose} sx={{ mt: 1, borderRadius: "24px" }}>
                                    {t.close}
                                </Button>
                            </Stack>
                        ) : (
                            <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)} sx={{ pt: 1 }}>
                                <Stack spacing={3}>
                                    <Typography variant="body1" color="text.secondary">
                                        {t.intro}
                                    </Typography>

                                    <Controller
                                        name="name"
                                        control={control}
                                        rules={{ validate: requiredText }}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                label={t.name}
                                                fullWidth
                                                required
                                                error={!!errors.name}
                                                helperText={errors.name?.message}
                                                sx={fieldSx}
                                                slotProps={{ htmlInput: { maxLength: 100 } }}
                                            />
                                        )}
                                    />

                                    <Controller
                                        name="rate"
                                        control={control}
                                        rules={{ required: t.chooseRate }}
                                        render={({ field }) => {
                                            const shown = hoverRate !== -1 ? hoverRate : field.value;
                                            return (
                                                <Box>
                                                    <Typography variant="body1" fontWeight={600}>
                                                        {t.rateQuestion} *
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary" mb={1}>
                                                        {t.rateHint}
                                                    </Typography>
                                                    <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1.5}>
                                                        <Rating
                                                            name="rate"
                                                            value={field.value}
                                                            onChange={(_, value) => field.onChange(value)}
                                                            onChangeActive={(_, value) => setHoverRate(value)}
                                                            size="large"
                                                        />
                                                        {shown ? (
                                                            <Typography variant="body2" fontWeight={600} color="text.secondary">
                                                                {t.rateLabels[shown - 1]}
                                                            </Typography>
                                                        ) : null}
                                                    </Stack>
                                                    {errors.rate && <FormHelperText error>{errors.rate.message}</FormHelperText>}
                                                </Box>
                                            );
                                        }}
                                    />

                                    <Controller
                                        name="content"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                label={t.comment}
                                                placeholder={t.commentPlaceholder}
                                                fullWidth
                                                multiline
                                                rows={4}
                                                sx={fieldSx}
                                                slotProps={{ htmlInput: { maxLength: 2000 } }}
                                            />
                                        )}
                                    />

                                    {failed && <Alert severity="error">{t.failed}</Alert>}

                                    <Button
                                        type="submit"
                                        variant="contained"
                                        size="large"
                                        fullWidth
                                        disabled={isSubmitting}
                                        startIcon={isSubmitting ? <CircularProgress size={18} /> : null}
                                        sx={{ borderRadius: "24px" }}
                                    >
                                        {t.send}
                                    </Button>
                                </Stack>
                            </Box>
                        )}
                    </DialogContent>
                </Dialog>
            </ThemeProvider>
        </>
    );
}
