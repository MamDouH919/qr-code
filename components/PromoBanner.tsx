"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Button, Chip, Container, Fab, Paper, Stack, Typography, useTheme, Zoom } from "@mui/material";
import { CheckCircle, QrCode2 } from "@mui/icons-material";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://qr.mountain-egy.site").replace(/\/$/, "");

const translations = {
    ar: {
        badge: "عرض خاص",
        title: "احصل على الـ QR Code الخاص بنشاطك",
        like: "اعمل صفحة زي",
        highlight: "واستمتع بأول شهر مجاناً",
        others: "وبنعمل صفحات لكل الأنشطة التانية كمان.",
        points: ["صفحة احترافية بإسمك وألوانك", "عدّل بياناتك في أي وقت بدون ما يتغير الـ QR", "إحصائيات لزيارات صفحتك"],
        cta: "ابدأ مجاناً",
        floating: "أول شهر مجاناً",
        fine: "بدون بطاقة دفع. بعد الشهر المجاني تدفع سعر الباقة لو حبيت تكمل.",
    },
    en: {
        badge: "Special offer",
        title: "Get a QR code for your business",
        like: "Get a page like",
        highlight: "and enjoy your first month free",
        others: "We make pages for every other business too.",
        points: ["A professional page with your name and colors", "Edit your details anytime, the QR never changes", "Visit statistics for your page"],
        cta: "Start free",
        floating: "1 month free",
        fine: "No card needed. After the free month you pay the plan price, only if you want to continue.",
    },
};

type Pitch = { title: string; points: string[] };

/**
 * The banner's wording by the kind of page it sits on: someone who scans a restaurant's
 * code and owns a business is likelier to recognise themselves in "Own a restaurant?".
 */
const PITCHES: Record<string, Record<"ar" | "en", Pitch>> = {
    restaurant: {
        ar: { title: "عندك مطعم أو كافيه؟", points: ["صور المنيو وأرقام الدليفري في صفحة واحدة", "غيّر المنيو في أي وقت من غير ما تطبع QR جديد"] },
        en: { title: "Own a restaurant or cafe?", points: ["Menu photos and delivery numbers on one page", "Change your menu anytime without printing a new QR"] },
    },
    clinic: {
        ar: { title: "عندك عيادة أو مركز طبي؟", points: ["أرقام الحجز وعناوين الفروع في صفحة واحدة", "المرضى يحفظوا رقمك على موبايلهم بضغطة"] },
        en: { title: "Run a clinic or medical center?", points: ["Booking numbers and branch addresses on one page", "Patients save your number to their phone in one tap"] },
    },
    shop: {
        ar: { title: "عندك محل؟", points: ["صور منتجاتك والسوشيال ميديا في صفحة واحدة", "عنوانك وأرقامك وطرق الدفع قدام العميل"] },
        en: { title: "Own a shop?", points: ["Product photos and social media on one page", "Your address, numbers and payment methods in front of customers"] },
    },
    cars: {
        ar: { title: "عندك معرض أو مركز أو مكتب تأجير سيارات؟", points: ["صور عربياتك أو شغلك وأرقامك في صفحة واحدة", "العميل يكلمك واتساب بضغطة"] },
        en: { title: "In the car business?", points: ["Photos of your cars or work and your numbers on one page", "Customers message you on WhatsApp in one tap"] },
    },
    real_estate: {
        ar: { title: "شغال في العقارات؟", points: ["صور مشاريعك وأرقامك في صفحة واحدة", "حط الـ QR على اليافطة أو الكارت والعميل يوصلك"] },
        en: { title: "In real estate?", points: ["Project photos and your numbers on one page", "Put the QR on a sign or card and buyers reach you"] },
    },
    services: {
        ar: { title: "عندك شركة أو مكتب خدمات؟", points: ["خدماتك وفروعك وأرقامك في صفحة واحدة", "العميل يحفظ رقمك على موبايله بضغطة"] },
        en: { title: "Run a services company?", points: ["Your services, branches and numbers on one page", "Customers save your number to their phone in one tap"] },
    },
};

/**
 * "Get your own QR, first month free" card shown at the bottom of every client page,
 * plus a floating button that scrolls to it while it is still further down.
 */
export default function PromoBanner({ slug, name, category }: { slug: string; name: string; category?: string }) {
    const theme = useTheme();
    const language = theme.direction === "rtl" ? "ar" : "en";
    const t = translations[language];
    const pitch = category ? PITCHES[category]?.[language] : undefined;
    // The type's own two points, then the statistics one that suits everyone.
    const points = pitch ? [...pitch.points, t.points[2]] : t.points;
    const href = `${SITE}/get-qr?ref=${encodeURIComponent(slug)}&lang=${language}`;

    const cardRef = useRef<HTMLDivElement>(null);
    const [showFloating, setShowFloating] = useState(false);

    useEffect(() => {
        const node = cardRef.current;
        if (!node || typeof IntersectionObserver === "undefined") return;

        const observer = new IntersectionObserver(
            ([entry]) => setShowFloating(!entry.isIntersecting && entry.boundingClientRect.top > 0),
            // The card counts as visible only once it clears the floating button.
            { rootMargin: "0px 0px -80px 0px" },
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    const scrollToCard = () => cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });

    return (
        <>
            <Container ref={cardRef}>
                <Paper
                    sx={{
                        p: 3,
                        borderRadius: 2,
                        border: 1,
                        borderColor: "primary.main",
                        backgroundImage: `linear-gradient(135deg, ${theme.palette.primary.main}22 0%, transparent 70%)`,
                    }}
                >
                    <Stack spacing={2} sx={{ alignItems: "flex-start" }}>
                        <Chip icon={<QrCode2 />} label={t.badge} color="primary" size="small" />
                        <Box>
                            <Typography variant="h6" sx={{ fontWeight: 800 }}>
                                {pitch?.title ?? t.title}
                            </Typography>
                            {pitch && (
                                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                                    {t.like} <bdi>{name}</bdi>
                                </Typography>
                            )}
                            <Typography variant="h6" color="primary" sx={{ fontWeight: 800 }}>
                                {t.highlight}
                            </Typography>
                        </Box>
                        <Stack spacing={0.75}>
                            {points.map((point) => (
                                <Stack key={point} direction="row" spacing={1} sx={{ alignItems: "center" }}>
                                    <CheckCircle color="primary" sx={{ fontSize: 18 }} />
                                    <Typography variant="body2">{point}</Typography>
                                </Stack>
                            ))}
                        </Stack>
                        <Button
                            variant="contained"
                            size="large"
                            fullWidth
                            component="a"
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {t.cta}
                        </Button>
                        <Typography variant="caption" color="text.secondary">
                            {pitch && `${t.others} `}
                            {t.fine}
                        </Typography>
                    </Stack>
                </Paper>
            </Container>

            {/* Equal side gaps keep it clear of the language button in both directions. */}
            <Box
                sx={{
                    position: "fixed",
                    left: 76,
                    right: 76,
                    bottom: 14,
                    zIndex: 100,
                    display: "flex",
                    justifyContent: "center",
                    pointerEvents: "none",
                }}
            >
                <Zoom in={showFloating}>
                    <Fab
                        variant="extended"
                        color="primary"
                        onClick={scrollToCard}
                        sx={{
                            gap: 1,
                            maxWidth: "100%",
                            whiteSpace: "nowrap",
                            fontWeight: 800,
                            textTransform: "none",
                            pointerEvents: "auto",
                            boxShadow: "0 4px 15px rgba(0, 0, 0, 0.9)",
                        }}
                    >
                        <QrCode2 />
                        {t.floating}
                    </Fab>
                </Zoom>
            </Box>
        </>
    );
}
