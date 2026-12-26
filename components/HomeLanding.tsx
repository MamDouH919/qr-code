"use client";

import Image from "next/image";
import Link from "next/link";
import { Box, Button, Card, CardContent, Container, Grid, Stack, Typography } from "@mui/material";
import { BarChart, Language, Palette, Payments, Schedule, Star } from "@mui/icons-material";

import CustomerImagesSection from "@/components/Customers";
import { ClosingSection, Hero, MarketingShell, PricingSection, SectionTitle, StepsSection, section } from "@/components/MarketingParts";
import type { IndustrySlug } from "@/lib/industries";
import type { Lang } from "@/lib/plans";
import { layoutQr, svgDataUrl } from "@/lib/qr-design";
import { SITE_URL } from "@/lib/site";

const translations = {
    ar: {
        badge: "أول شهر مجاناً",
        title: "كل بيانات نشاطك",
        titleAccent: "في QR Code واحد",
        subtitle:
            "بنعملك صفحة موبايل باسمك وألوانك، فيها أرقامك وفروعك وصورك والسوشيال ميديا. العميل يعمل scan ويوصل لكل حاجة، على المنيو أو الكارت أو باب المحل.",
        examples: "شوف صفحات عملائنا",
        points: ["بدون بطاقة دفع", "إحنا اللي بنجهز الصفحة", "عدّل بياناتك والـ QR زي ما هو"],
        industriesTitle: "مناسب لنشاطك",
        industriesSubtitle: "كل نشاط بيعرض اللي عملاءه بيدوروا عليه",
        industries: [
            ["مطاعم وكافيهات", "صور المنيو وأرقام الدليفري والفروع"],
            ["محلات", "صور المنتجات والعروض والسوشيال ميديا"],
            ["عيادات ودكاترة", "الخدمات والعناوين وأرقام الحجز"],
            ["عقارات", "صور المشاريع وطرق التواصل"],
            ["سيارات", "صور العربيات وأرقام الحجز والصيانة"],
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
    },
    en: {
        badge: "First month free",
        title: "Everything about your business",
        titleAccent: "in one QR code",
        subtitle:
            "We build you a mobile page with your name and colors, holding your numbers, branches, photos and social media. Customers scan it from your menu, card or shop door and find it all.",
        examples: "See our clients' pages",
        points: ["No card needed", "We set the page up for you", "Edit your details, keep the same QR"],
        industriesTitle: "Made for your business",
        industriesSubtitle: "Each business shows what its customers look for",
        industries: [
            ["Restaurants & cafes", "Menu photos, delivery numbers and branches"],
            ["Shops", "Product photos, offers and social media"],
            ["Clinics & doctors", "Services, addresses and booking numbers"],
            ["Real estate", "Project photos and contact details"],
            ["Cars", "Car photos, booking and service numbers"],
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
    },
};

const FEATURE_ICONS = [BarChart, Palette, Schedule, Language, Star, Payments];
const INDUSTRY_IMAGES = [
    "/modern-restaurant-interior-with-customers-scanning.jpg",
    "/retail-clothing-store-with-qr-code-displays-and-sh.jpg",
    "/professional-healthcare-clinic-waiting-room-with-q.jpg",
    "/modern-real-estate-office-with-qr-codes-for-proper.jpg",
    "/car-with-qr-code-on-rear-window.jpg",
];

/** Each industry's own page, in the order of the cards. Those pages are Arabic only. */
const INDUSTRY_PAGES: IndustrySlug[] = ["qr-restaurants", "qr-shops", "qr-clinics", "qr-real-estate", "qr-cars"];

const SAMPLE_QR = svgDataUrl(
    layoutQr(`${SITE_URL}/qr-generator`, { color: "#2e7d32", color2: "#0b3d17", background: "#ffffff", body: "rounded", frame: "rounded", ball: "rounded" }, null).svg,
);

/** Points to the free generator, which is Arabic only. */
function FreeQrBanner() {
    return (
        <Container maxWidth="lg" sx={section}>
            <Card sx={{ border: 1, borderColor: "primary.main" }}>
                <CardContent component={Stack} direction={{ xs: "column", sm: "row" }} useFlexGap sx={{ gap: { xs: 3, md: 5 }, alignItems: "center", p: { xs: 3, md: 5 } }}>
                    <Box component="img" src={SAMPLE_QR} alt="" sx={{ width: { xs: 160, md: 200 }, height: "auto", borderRadius: 2, flexShrink: 0 }} />
                    <Box sx={{ textAlign: { xs: "center", sm: "start" } }}>
                        <Typography component="h2" sx={{ fontWeight: 800, fontSize: { xs: "1.6rem", md: "2.1rem" }, mb: 1 }}>محتاج QR Code بس؟ اعمله مجاناً</Typography>
                        <Typography color="text.secondary" sx={{ fontSize: "1.1rem", lineHeight: 1.9, mb: 2.5 }}>
                            حط أي رابط، اختار اللون والشكل، وضيف اللوجو بتاعك. نزّله جاهز للطباعة من غير تسجيل.
                        </Typography>
                        <Button component={Link} href="/qr-generator" variant="outlined" color="inherit" size="large">اعمل QR مجاناً</Button>
                    </Box>
                </CardContent>
            </Card>
        </Container>
    );
}

/** The marketing home page. Arabic by default, English at /?lang=en. */
export default function HomeLanding({ language }: { language: Lang }) {
    const t = translations[language];

    return (
        <MarketingShell language={language}>
            <Hero
                language={language}
                source="home"
                badge={t.badge}
                title={t.title}
                accent={t.titleAccent}
                subtitle={t.subtitle}
                points={t.points}
                secondary={{ href: "#clients", label: t.examples }}
                switchHref={language === "ar" ? "/?lang=en" : "/"}
            />

            <CustomerImagesSection language={language} />

            <StepsSection language={language} />

            <Container maxWidth="lg" sx={section}>
                <SectionTitle title={t.industriesTitle} subtitle={t.industriesSubtitle} />
                <Grid container spacing={3} sx={{ justifyContent: "center" }}>
                    {t.industries.map(([title, text], index) => (
                        <Grid size={{ xs: 12, sm: 6, md: 12 / 5 }} key={title}>
                            <Card sx={{ height: "100%" }}>
                                <Box sx={{ position: "relative", aspectRatio: "16/9" }}>
                                    <Image src={INDUSTRY_IMAGES[index]} alt="" fill style={{ objectFit: "cover" }} sizes="(max-width: 600px) 100vw, (max-width: 960px) 50vw, 20vw" />
                                </Box>
                                <CardContent sx={{ textAlign: "center" }}>
                                    <Typography variant="h6" component="h3" gutterBottom sx={{ fontWeight: 700 }}>{title}</Typography>
                                    <Typography variant="body2" color="text.secondary">{text}</Typography>
                                    {language === "ar" && (
                                        <Typography component={Link} href={`/${INDUSTRY_PAGES[index]}`} variant="body2" sx={{ display: "inline-block", mt: 1, color: "#81c784", fontWeight: 700 }}>
                                            تفاصيل أكتر
                                        </Typography>
                                    )}
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Container>

            {language === "ar" && <FreeQrBanner />}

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

            <PricingSection language={language} source="home" />
            <ClosingSection language={language} source="home" />
        </MarketingShell>
    );
}
