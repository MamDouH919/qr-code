"use client";

import { type ReactNode, useEffect, useLayoutEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Box, Button, Card, CardContent, Chip, Container, CssBaseline, Grid, Stack, ThemeProvider, Typography } from "@mui/material";
import { ArrowBack, ArrowForward, Bolt, CheckCircle, People, QrCode2, Smartphone, WhatsApp } from "@mui/icons-material";

import EmotionRegistry from "@/lib/emotion-registry";
import { PLANS, PLAN_IDS, type Lang, type PlanId } from "@/lib/plans";
import { SALES_WHATSAPP } from "@/lib/site";
import getTheme from "@/lib/theme";

/** Pieces shared by the home page and the per-industry pages. */

const PHONES = ["201060168136", SALES_WHATSAPP];
const FOOTER_LINKS = [["/qr-restaurants", "QR للمطاعم"], ["/qr-shops", "QR للمحلات"], ["/qr-clinics", "QR للعيادات"], ["/qr-real-estate", "QR للعقارات"], ["/qr-cars", "QR للسيارات"]];
const STEP_ICONS = [People, Smartphone, QrCode2];
export const section = { py: { xs: 6, md: 10 } };

/** `source` is stored with the request, so the dashboard shows which page brought it. */
export const signupHref = (language: Lang, source: string, plan?: PlanId) =>
    `/get-qr?ref=${source}&lang=${language}${plan ? `&plan=${plan}` : ""}`;

const translations = {
    ar: {
        other: "English",
        cta: "ابدأ شهرك المجاني",
        howTitle: "إزاي تبدأ؟",
        howSubtitle: "٣ خطوات بس",
        steps: [
            ["١. ابعت بياناتك", "اختار الباقة واكتب اسم نشاطك ورقمك. الطلب بياخد دقيقة."],
            ["٢. نجهزلك الصفحة", "بنتواصل معاك على واتساب، وناخد اللوجو والصور والبيانات ونجهز صفحتك."],
            ["٣. استلم الـ QR", "اطبعه على المنيو أو الكروت أو الاستاندات، وعملاءك يوصلولك بـ scan واحد."],
        ],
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
        cta: "Start your free month",
        howTitle: "How it works",
        howSubtitle: "Just three steps",
        steps: [
            ["1. Send your details", "Pick a plan and leave your business name and number. It takes a minute."],
            ["2. We build your page", "We contact you on WhatsApp, collect your logo, photos and details, and set up your page."],
            ["3. Get your QR code", "Print it on menus, cards or stands, and customers reach you with one scan."],
        ],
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

export function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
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

export function IconCircle({ children }: { children: ReactNode }) {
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

export function TopBar({ language, switchHref }: { language: Lang; switchHref?: string }) {
    const t = translations[language];
    return (
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", py: 2 }}>
            <Link href={language === "ar" ? "/" : "/?lang=en"}>
                <Image src="/mountain/logo.webp" alt="Mountain" width={52} height={52} style={{ borderRadius: "50%" }} priority />
            </Link>
            {switchHref && (
                <Button component="a" href={switchHref} hrefLang={language === "ar" ? "en" : "ar"} color="inherit">
                    {t.other}
                </Button>
            )}
        </Stack>
    );
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Theme, styles and page direction around a whole marketing page. */
export function MarketingShell({ language, children }: { language: Lang; children: ReactNode }) {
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

    return (
        <EmotionRegistry rtl={dir === "rtl"}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {/* dir and lang sit here too, so the server-rendered page is right before any script runs. */}
                <Box dir={dir} lang={language} sx={{ minHeight: "100vh", bgcolor: "background.default", overflowX: "clip" }}>
                    {children}
                </Box>
            </ThemeProvider>
        </EmotionRegistry>
    );
}

type HeroProps = {
    language: Lang;
    source: string;
    badge: string;
    title: string;
    accent: string;
    subtitle: string;
    points: string[];
    secondary: { href: string; label: string };
    switchHref?: string;
};

export function Hero({ language, source, badge, title, accent, subtitle, points, secondary, switchHref }: HeroProps) {
    const t = translations[language];
    const NextIcon = language === "ar" ? ArrowBack : ArrowForward;

    return (
        <Box component="header" sx={{ background: "linear-gradient(160deg, rgba(46, 125, 50, 0.35) 0%, transparent 65%)" }}>
            <Container maxWidth="lg">
                <TopBar language={language} switchHref={switchHref} />

                <Stack spacing={3} sx={{ alignItems: "center", textAlign: "center", pt: { xs: 4, md: 7 }, pb: { xs: 7, md: 11 } }}>
                    <Chip icon={<Bolt />} label={badge} color="primary" />
                    <Typography component="h1" sx={{ fontWeight: 800, fontSize: { xs: "2.1rem", md: "3.5rem" }, lineHeight: 1.4 }}>
                        {title}{" "}
                        <Box component="span" sx={{ color: "#81c784", display: "block" }}>
                            {accent}
                        </Box>
                    </Typography>
                    <Typography color="text.secondary" sx={{ maxWidth: 700, fontSize: { xs: "1.05rem", md: "1.2rem" }, lineHeight: 1.9 }}>
                        {subtitle}
                    </Typography>
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ width: { xs: "100%", sm: "auto" } }}>
                        <Button variant="contained" size="large" component="a" href={signupHref(language, source)} endIcon={<NextIcon />} sx={{ px: 4, py: 1.5, fontWeight: 800 }}>
                            {t.cta}
                        </Button>
                        <Button variant="outlined" color="inherit" size="large" component="a" href={secondary.href} sx={{ px: 4, py: 1.5 }}>
                            {secondary.label}
                        </Button>
                    </Stack>
                    <Stack direction="row" useFlexGap sx={{ flexWrap: "wrap", justifyContent: "center", columnGap: 3, rowGap: 1 }}>
                        {points.map((point) => (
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
    );
}

export function StepsSection({ language }: { language: Lang }) {
    const t = translations[language];
    return (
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
    );
}

export function PricingSection({ language, source }: { language: Lang; source: string }) {
    const t = translations[language];
    // Prices follow the visitor's country. Egypt is the default if the lookup fails.
    const [country, setCountry] = useState("EG");
    useEffect(() => {
        fetch("https://ipapi.co/json/")
            .then((res) => res.json())
            .then((data) => typeof data?.country === "string" && setCountry(data.country))
            .catch(() => undefined);
    }, []);
    const egypt = country === "EG";

    return (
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
                                    <Button variant={plan.featured ? "contained" : "outlined"} color={plan.featured ? "primary" : "inherit"} size="large" fullWidth component="a" href={signupHref(language, source, id)}>
                                        {t.choose}
                                    </Button>
                                </CardContent>
                            </Card>
                        </Grid>
                    );
                })}
            </Grid>
        </Container>
    );
}

export function ClosingSection({ language, source }: { language: Lang; source: string }) {
    const t = translations[language];
    const NextIcon = language === "ar" ? ArrowBack : ArrowForward;
    const whatsappHref = `https://wa.me/${SALES_WHATSAPP}?text=${encodeURIComponent(t.whatsappMessage)}`;

    return (
        <>
            <Box sx={{ ...section, textAlign: "center", bgcolor: "rgba(46, 125, 50, 0.18)" }}>
                <Container maxWidth="sm">
                    <SectionTitle title={t.finalTitle} subtitle={t.finalText} />
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "center" }}>
                        <Button variant="contained" size="large" component="a" href={signupHref(language, source)} endIcon={<NextIcon />} sx={{ px: 4, fontWeight: 800 }}>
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
                    <Box sx={{ maxWidth: 360 }}>
                        <Typography color="text.secondary">{t.footerAbout}</Typography>
                        {language === "ar" && (
                            <Typography component={Link} href="/qr-generator" sx={{ display: "inline-block", mt: 1, color: "#81c784", textDecoration: "none" }}>
                                اعمل QR Code مجاناً
                            </Typography>
                        )}
                    </Box>
                    {language === "ar" && (
                        <Box>
                            <Typography sx={{ fontWeight: 700, mb: 1 }}>حسب نشاطك</Typography>
                            {FOOTER_LINKS.map(([href, label]) => (
                                <Typography key={href} component={Link} href={href} color="text.secondary" sx={{ display: "block", textDecoration: "none" }}>
                                    {label}
                                </Typography>
                            ))}
                        </Box>
                    )}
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
        </>
    );
}
