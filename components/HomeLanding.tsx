"use client";

import { type ReactNode, useEffect, useLayoutEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Box, Button, Card, CardContent, Chip, Container, CssBaseline, Grid, Stack, ThemeProvider, Typography } from "@mui/material";
import {
    ArrowBack,
    ArrowForward,
    BarChart,
    Bolt,
    CheckCircle,
    Language,
    Palette,
    Payments,
    People,
    QrCode2,
    Schedule,
    Smartphone,
    Star,
    WhatsApp,
} from "@mui/icons-material";

import CustomerImagesSection from "@/components/Customers";
import EmotionRegistry from "@/lib/emotion-registry";
import { PLANS, PLAN_IDS, type Lang, type PlanId } from "@/lib/plans";
import { SALES_WHATSAPP } from "@/lib/site";
import getTheme from "@/lib/theme";

const PHONES = ["201060168136", SALES_WHATSAPP];

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const translations = {
    ar: {
        other: "English",
        badge: "أول شهر مجاناً",
        title: "كل بيانات نشاطك",
        titleAccent: "في QR Code واحد",
        subtitle:
            "بنعملك صفحة موبايل باسمك وألوانك، فيها أرقامك وفروعك وصورك والسوشيال ميديا. العميل يعمل scan ويوصل لكل حاجة، على المنيو أو الكارت أو باب المحل.",
        cta: "ابدأ شهرك المجاني",
        examples: "شوف صفحات عملائنا",
        points: ["بدون بطاقة دفع", "إحنا اللي بنجهز الصفحة", "عدّل بياناتك والـ QR زي ما هو"],
        howTitle: "إزاي تبدأ؟",
        howSubtitle: "٣ خطوات بس",
        steps: [
            ["١. ابعت بياناتك", "اختار الباقة واكتب اسم نشاطك ورقمك. الطلب بياخد دقيقة."],
            ["٢. نجهزلك الصفحة", "بنتواصل معاك على واتساب، وناخد اللوجو والصور والبيانات ونجهز صفحتك."],
            ["٣. استلم الـ QR", "اطبعه على المنيو أو الكروت أو الاستاندات، وعملاءك يوصلولك بـ scan واحد."],
        ],
        industriesTitle: "مناسب لنشاطك",
        industriesSubtitle: "كل نشاط بيعرض اللي عملاءه بيدوروا عليه",
        industries: [
            ["مطاعم وكافيهات", "صور المنيو وأرقام الدليفري والفروع"],
            ["محلات", "صور المنتجات والعروض والسوشيال ميديا"],
            ["عيادات ودكاترة", "الخدمات والعناوين وأرقام الحجز"],
            ["عقارات", "صور المشاريع وطرق التواصل"],
        ],
        featuresTitle: "إيه اللي هتلاقيه في صفحتك؟",
        featuresSubtitle: "كل اللي عميلك محتاجه، من غير ما ينزّل تطبيق",
        features: [
            ["إحصائيات الزيارات", "اعرف كام واحد زار صفحتك كل يوم."],
            ["تصميم بهويتك", "اللوجو والألوان والصور بتاعة نشاطك."],
            ["تعديل في أي وقت", "غيّر الأرقام أو الصور من غير ما تطبع QR جديد."],
            ["عربي وإنجليزي", "العميل يقرا الصفحة باللغة اللي تناسبه."],
            ["تقييمات العملاء", "عملاءك يقيّموك ويكتبوا رأيهم على صفحتك."],
            ["طرق الدفع", "اعرض إنستاباي والمحافظ الإلكترونية والحساب البنكي."],
        ],
        phoneAlt: "صفحة QR مفتوحة على الموبايل",
        pricingTitle: "الأسعار",
        pricingSubtitle: "جرّب أول شهر مجاناً، وبعده كمّل بالباقة اللي تناسبك",
        popular: "الأكثر طلباً",
        planFor: { basic: "للأفراد", professional: "الأنسب للأنشطة التجارية", enterprise: "للشركات والأنشطة الكبيرة" },
        price: (egypt: boolean, egp: number, usd: number) => (egypt ? `${egp} جنيه` : `$${usd}`),
        firstMonth: "أول شهر مجاناً",
        renewal: (years: number, price: string) => `التجديد بعد ${years === 1 ? "سنة" : "سنتين"}: ${price} / سنة`,
        choose: "ابدأ مجاناً",
        finalTitle: "جاهز تبدأ؟",
        finalText: "ابعت بيانات نشاطك دلوقتي وجرّب صفحتك أول شهر مجاناً.",
        whatsapp: "اسألنا على واتساب",
        whatsappMessage: "أهلاً، عايز أعرف تفاصيل أكتر عن صفحة الـ QR لنشاطي.",
        footerAbout: "صفحات QR Code احترافية للأنشطة التجارية والأفراد.",
        contact: "تواصل معانا",
        rights: "كل الحقوق محفوظة.",
    },
    en: {
        other: "العربية",
        badge: "First month free",
        title: "Everything about your business",
        titleAccent: "in one QR code",
        subtitle:
            "We build you a mobile page with your name and colors, holding your numbers, branches, photos and social media. Customers scan it from your menu, card or shop door and find it all.",
        cta: "Start your free month",
        examples: "See our clients' pages",
        points: ["No card needed", "We set the page up for you", "Edit your details, keep the same QR"],
        howTitle: "How it works",
        howSubtitle: "Just three steps",
        steps: [
            ["1. Send your details", "Pick a plan and leave your business name and number. It takes a minute."],
            ["2. We build your page", "We contact you on WhatsApp, collect your logo, photos and details, and set up your page."],
            ["3. Get your QR code", "Print it on menus, cards or stands, and customers reach you with one scan."],
        ],
        industriesTitle: "Made for your business",
        industriesSubtitle: "Each business shows what its customers look for",
        industries: [
            ["Restaurants & cafes", "Menu photos, delivery numbers and branches"],
            ["Shops", "Product photos, offers and social media"],
            ["Clinics & doctors", "Services, addresses and booking numbers"],
            ["Real estate", "Project photos and contact details"],
        ],
        featuresTitle: "What's on your page?",
        featuresSubtitle: "Everything your customer needs, with no app to install",
        features: [
            ["Visit statistics", "See how many people visit your page each day."],
            ["Your own branding", "Your logo, your colors and your photos."],
            ["Edit anytime", "Change numbers or photos without printing a new QR code."],
            ["Arabic & English", "Customers read the page in the language that suits them."],
            ["Customer reviews", "Customers rate you and share their opinion on your page."],
            ["Payment methods", "Show your InstaPay, mobile wallets and bank account."],
        ],
        phoneAlt: "A QR page open on a phone",
        pricingTitle: "Pricing",
        pricingSubtitle: "Try the first month free, then continue with the plan that suits you",
        popular: "Most popular",
        planFor: { basic: "For individuals", professional: "Best for businesses", enterprise: "For larger organizations" },
        price: (egypt: boolean, egp: number, usd: number) => (egypt ? `${egp} EGP` : `$${usd}`),
        firstMonth: "First month free",
        renewal: (years: number, price: string) => `Renewal after ${years === 1 ? "1 year" : `${years} years`}: ${price} / year`,
        choose: "Start free",
        finalTitle: "Ready to start?",
        finalText: "Send your business details now and try your page free for the first month.",
        whatsapp: "Ask us on WhatsApp",
        whatsappMessage: "Hi, I'd like to know more about a QR page for my business.",
        footerAbout: "Professional QR code pages for businesses and individuals.",
        contact: "Contact",
        rights: "All rights reserved.",
    },
};

const STEP_ICONS = [People, Smartphone, QrCode2];
const FEATURE_ICONS = [BarChart, Palette, Schedule, Language, Star, Payments];
const INDUSTRY_IMAGES = [
    "/modern-restaurant-interior-with-customers-scanning.jpg",
    "/retail-clothing-store-with-qr-code-displays-and-sh.jpg",
    "/professional-healthcare-clinic-waiting-room-with-q.jpg",
    "/modern-real-estate-office-with-qr-codes-for-proper.jpg",
];

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
    return (
        <Box sx={{ textAlign: "center", mb: { xs: 4, md: 6 } }}>
            <Typography component="h2" sx={{ fontWeight: 800, fontSize: { xs: "1.75rem", md: "2.5rem" }, mb: 1 }}>
                {title}
            </Typography>
            <Typography color="text.secondary" sx={{ fontSize: { xs: "1rem", md: "1.15rem" } }}>
                {subtitle}
            </Typography>
        </Box>
    );
}

function IconCircle({ children }: { children: ReactNode }) {
    return (
        <Box
            sx={{
                width: 60,
                height: 60,
                mx: "auto",
                mb: 2,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                bgcolor: "rgba(102, 187, 106, 0.14)",
                color: "#81c784",
                "& svg": { fontSize: 30 },
            }}
        >
            {children}
        </Box>
    );
}

/** The marketing home page. Arabic by default, English at /?lang=en. */
export default function HomeLanding({ language }: { language: Lang }) {
    const t = translations[language];
    const dir = language === "ar" ? "rtl" : "ltr";
    // Same colors as the signup form the buttons lead to.
    const theme = useMemo(
        () => getTheme({ backgroundDefault: "#000", backgroundPaper: "#1b1a1a", primaryColor: "#2e7d32", secondaryColor: "#4f4e4e", dir }),
        [dir],
    );

    useIsomorphicLayoutEffect(() => {
        document.documentElement.setAttribute("dir", dir);
        document.documentElement.setAttribute("lang", language);
    }, [dir, language]);

    // Prices follow the visitor's country. Egypt is the default if the lookup fails.
    const [country, setCountry] = useState("EG");
    useEffect(() => {
        fetch("https://ipapi.co/json/")
            .then((res) => res.json())
            .then((data) => typeof data?.country === "string" && setCountry(data.country))
            .catch(() => undefined);
    }, []);
    const egypt = country === "EG";

    const signupHref = (plan?: PlanId) => `/get-qr?ref=home&lang=${language}${plan ? `&plan=${plan}` : ""}`;
    const whatsappHref = `https://wa.me/${SALES_WHATSAPP}?text=${encodeURIComponent(t.whatsappMessage)}`;
    const NextIcon = dir === "rtl" ? ArrowBack : ArrowForward;
    const section = { py: { xs: 6, md: 10 } };

    return (
        <EmotionRegistry rtl={dir === "rtl"}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {/* dir and lang sit here too, so the server-rendered page is right before any script runs. */}
                <Box dir={dir} lang={language} sx={{ minHeight: "100vh", bgcolor: "background.default", overflowX: "clip" }}>
                    <Box component="header" sx={{ background: "linear-gradient(160deg, rgba(46, 125, 50, 0.35) 0%, transparent 65%)" }}>
                        <Container maxWidth="lg">
                            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", py: 2 }}>
                                <Image src="/mountain/logo.webp" alt="Mountain" width={52} height={52} style={{ borderRadius: "50%" }} priority />
                                <Button component="a" href={language === "ar" ? "/?lang=en" : "/"} hrefLang={language === "ar" ? "en" : "ar"} color="inherit">
                                    {t.other}
                                </Button>
                            </Stack>

                            <Stack spacing={3} sx={{ alignItems: "center", textAlign: "center", pt: { xs: 4, md: 7 }, pb: { xs: 7, md: 11 } }}>
                                <Chip icon={<Bolt />} label={t.badge} color="primary" />
                                <Typography component="h1" sx={{ fontWeight: 800, fontSize: { xs: "2.1rem", md: "3.5rem" }, lineHeight: 1.4 }}>
                                    {t.title}{" "}
                                    <Box component="span" sx={{ color: "#81c784", display: "block" }}>
                                        {t.titleAccent}
                                    </Box>
                                </Typography>
                                <Typography color="text.secondary" sx={{ maxWidth: 700, fontSize: { xs: "1.05rem", md: "1.2rem" }, lineHeight: 1.9 }}>
                                    {t.subtitle}
                                </Typography>
                                <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ width: { xs: "100%", sm: "auto" } }}>
                                    <Button variant="contained" size="large" component="a" href={signupHref()} endIcon={<NextIcon />} sx={{ px: 4, py: 1.5, fontWeight: 800 }}>
                                        {t.cta}
                                    </Button>
                                    <Button variant="outlined" color="inherit" size="large" component="a" href="#clients" sx={{ px: 4, py: 1.5 }}>
                                        {t.examples}
                                    </Button>
                                </Stack>
                                <Stack direction="row" useFlexGap sx={{ flexWrap: "wrap", justifyContent: "center", columnGap: 3, rowGap: 1 }}>
                                    {t.points.map((point) => (
                                        <Stack key={point} direction="row" useFlexGap sx={{ alignItems: "center", gap: 1 }}>
                                            <CheckCircle sx={{ fontSize: 18, color: "#81c784" }} />
                                            <Typography variant="body2" color="text.secondary">
                                                {point}
                                            </Typography>
                                        </Stack>
                                    ))}
                                </Stack>
                            </Stack>
                        </Container>
                    </Box>

                    <CustomerImagesSection language={language} />

                    <Container maxWidth="lg" sx={section}>
                        <SectionTitle title={t.howTitle} subtitle={t.howSubtitle} />
                        <Grid container spacing={3}>
                            {t.steps.map(([title, text], index) => {
                                const Icon = STEP_ICONS[index];
                                return (
                                    <Grid size={{ xs: 12, md: 4 }} key={title}>
                                        <Card sx={{ height: "100%" }}>
                                            <CardContent sx={{ textAlign: "center", p: 3 }}>
                                                <IconCircle><Icon /></IconCircle>
                                                <Typography variant="h6" component="h3" gutterBottom sx={{ fontWeight: 700 }}>{title}</Typography>
                                                <Typography color="text.secondary">{text}</Typography>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                );
                            })}
                        </Grid>
                    </Container>

                    <Container maxWidth="lg" sx={section}>
                        <SectionTitle title={t.industriesTitle} subtitle={t.industriesSubtitle} />
                        <Grid container spacing={3}>
                            {t.industries.map(([title, text], index) => (
                                <Grid size={{ xs: 12, sm: 6, md: 3 }} key={title}>
                                    <Card sx={{ height: "100%" }}>
                                        <Box sx={{ position: "relative", aspectRatio: "16/9" }}>
                                            <Image src={INDUSTRY_IMAGES[index]} alt="" fill style={{ objectFit: "cover" }} sizes="(max-width: 600px) 100vw, (max-width: 960px) 50vw, 25vw" />
                                        </Box>
                                        <CardContent sx={{ textAlign: "center" }}>
                                            <Typography variant="h6" component="h3" gutterBottom sx={{ fontWeight: 700 }}>{title}</Typography>
                                            <Typography variant="body2" color="text.secondary">{text}</Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    </Container>

                    <Container maxWidth="lg" sx={section}>
                        <SectionTitle title={t.featuresTitle} subtitle={t.featuresSubtitle} />
                        <Grid container spacing={{ xs: 4, md: 6 }} sx={{ alignItems: "center" }}>
                            <Grid size={{ xs: 12, md: 7 }}>
                                <Grid container spacing={3}>
                                    {t.features.map(([title, text], index) => {
                                        const Icon = FEATURE_ICONS[index];
                                        return (
                                            <Grid size={{ xs: 12, sm: 6 }} key={title}>
                                                <Stack direction="row" useFlexGap sx={{ gap: 2 }}>
                                                    <Icon sx={{ fontSize: 30, color: "#81c784", flexShrink: 0 }} />
                                                    <Box>
                                                        <Typography variant="h6" component="h3" sx={{ fontWeight: 700 }}>{title}</Typography>
                                                        <Typography color="text.secondary">{text}</Typography>
                                                    </Box>
                                                </Stack>
                                            </Grid>
                                        );
                                    })}
                                </Grid>
                            </Grid>
                            <Grid size={{ xs: 12, md: 5 }}>
                                <Box sx={{ position: "relative", aspectRatio: "1/1", borderRadius: 4, overflow: "hidden" }}>
                                    <Image src="/smartphone-displaying-beautiful-qr-code-landing-pa.png" alt={t.phoneAlt} fill style={{ objectFit: "cover" }} sizes="(max-width: 960px) 100vw, 40vw" />
                                </Box>
                            </Grid>
                        </Grid>
                    </Container>

                    <Container maxWidth="lg" sx={section} id="pricing">
                        <SectionTitle title={t.pricingTitle} subtitle={t.pricingSubtitle} />
                        <Grid container spacing={3}>
                            {PLAN_IDS.map((id) => {
                                const plan = PLANS[id];
                                return (
                                    <Grid size={{ xs: 12, md: 4 }} key={id}>
                                        <Card sx={{ height: "100%", border: 2, borderColor: plan.featured ? "primary.main" : "divider" }}>
                                            <CardContent component={Stack} sx={{ height: "100%", p: 3, textAlign: "center" }}>
                                                <Box sx={{ minHeight: 32 }}>
                                                    {plan.featured && <Chip label={t.popular} color="primary" size="small" />}
                                                </Box>
                                                <Typography variant="h5" component="h3" sx={{ fontWeight: 800 }}>{plan.name}</Typography>
                                                <Typography color="text.secondary">{t.planFor[id]}</Typography>
                                                <Typography sx={{ mt: 2, color: "#81c784", fontWeight: 700 }}>{t.firstMonth}</Typography>
                                                <Typography sx={{ fontWeight: 800, fontSize: "2.25rem" }}>{t.price(egypt, plan.egp, plan.usd)}</Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {t.renewal(plan.years, t.price(egypt, plan.renewalEgp, plan.renewalUsd))}
                                                </Typography>
                                                <Stack spacing={1.25} sx={{ my: 3, flex: 1 }}>
                                                    {plan.features[language].map((feature) => (
                                                        <Stack key={feature} direction="row" useFlexGap sx={{ alignItems: "center", gap: 1 }}>
                                                            <CheckCircle sx={{ fontSize: 18, color: "#81c784" }} />
                                                            <Typography variant="body2">{feature}</Typography>
                                                        </Stack>
                                                    ))}
                                                </Stack>
                                                <Button variant={plan.featured ? "contained" : "outlined"} color={plan.featured ? "primary" : "inherit"} size="large" fullWidth component="a" href={signupHref(id)}>
                                                    {t.choose}
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                );
                            })}
                        </Grid>
                    </Container>

                    <Box sx={{ ...section, textAlign: "center", bgcolor: "rgba(46, 125, 50, 0.18)" }}>
                        <Container maxWidth="sm">
                            <SectionTitle title={t.finalTitle} subtitle={t.finalText} />
                            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "center" }}>
                                <Button variant="contained" size="large" component="a" href={signupHref()} endIcon={<NextIcon />} sx={{ px: 4, fontWeight: 800 }}>
                                    {t.cta}
                                </Button>
                                <Button variant="outlined" color="inherit" size="large" component="a" href={whatsappHref} target="_blank" rel="noopener noreferrer" startIcon={<WhatsApp />}>
                                    {t.whatsapp}
                                </Button>
                            </Stack>
                        </Container>
                    </Box>

                    <Container component="footer" maxWidth="lg" sx={{ py: 5 }}>
                        <Stack direction={{ xs: "column", sm: "row" }} useFlexGap sx={{ gap: 4, justifyContent: "space-between" }}>
                            <Typography color="text.secondary" sx={{ maxWidth: 360 }}>{t.footerAbout}</Typography>
                            <Box>
                                <Typography sx={{ fontWeight: 700, mb: 1 }}>{t.contact}</Typography>
                                {PHONES.map((phone) => (
                                    <Typography key={phone} component="a" href={`tel:+${phone}`} color="text.secondary" sx={{ display: "block", textDecoration: "none" }}>
                                        <bdi dir="ltr">+{phone}</bdi>
                                    </Typography>
                                ))}
                            </Box>
                        </Stack>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 4, textAlign: "center" }}>
                            © {new Date().getFullYear()} Mountain. {t.rights}
                        </Typography>
                    </Container>
                </Box>
            </ThemeProvider>
        </EmotionRegistry>
    );
}
