"use client";

import Image from "next/image";
import { Box, Card, CardActionArea, CardContent, Container, Grid, Stack, Typography } from "@mui/material";
import { BarChart, Collections, Payments, PhoneInTalk, Schedule, Star } from "@mui/icons-material";

import { ClosingSection, Hero, IconCircle, MarketingShell, PricingSection, SectionTitle, StepsSection, section } from "@/components/MarketingParts";
import { INDUSTRIES, type IndustrySlug } from "@/lib/industries";

const FEATURE_ICONS = [Collections, PhoneInTalk, Schedule, Star, Payments, BarChart];

type Example = { id: string; name: string; src: string };

/** Landing page for one kind of business: /qr-restaurants, /qr-shops… */
export default function IndustryLanding({ slug, examples }: { slug: IndustrySlug; examples: Example[] }) {
    const t = INDUSTRIES[slug];

    return (
        <MarketingShell language="ar">
            <Hero
                language="ar"
                source={slug}
                badge={t.badge}
                title={t.title}
                accent={t.accent}
                subtitle={t.subtitle}
                points={["أول شهر مجاناً", "بدون بطاقة دفع", "إحنا اللي بنجهز الصفحة"]}
                secondary={examples.length > 0 ? { href: "#examples", label: examples.length > 1 ? "شوف أمثلة حقيقية" : "شوف مثال حقيقي" } : { href: "#pricing", label: "شوف الأسعار" }}
            />

            {examples.length > 0 && (
                <Container maxWidth="lg" sx={section} id="examples">
                    <SectionTitle title={t.examplesTitle} subtitle={t.examplesSubtitle} />
                    <Grid container spacing={{ xs: 2, md: 3 }} sx={{ justifyContent: "center" }}>
                        {examples.map((client) => (
                            <Grid size={{ xs: 6, sm: 4, md: 3 }} key={client.id}>
                                <Card sx={{ height: "100%" }}>
                                    <CardActionArea component="a" href={`/${client.id}`} target="_blank" rel="noopener">
                                        <Box sx={{ position: "relative", aspectRatio: "3/2" }}>
                                            <Image src={client.src} alt="" fill style={{ objectFit: "cover" }} sizes="(max-width: 600px) 50vw, 25vw" />
                                        </Box>
                                        <CardContent sx={{ textAlign: "center", p: 1.5 }}>
                                            <Typography component="h3" noWrap sx={{ fontWeight: 700 }}>
                                                <bdi>{client.name}</bdi>
                                            </Typography>
                                        </CardContent>
                                    </CardActionArea>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            )}

            <Container maxWidth="lg" sx={section}>
                <SectionTitle title={t.featuresTitle} subtitle={t.featuresSubtitle} />
                <Grid container spacing={3}>
                    {t.features.map(([title, text], index) => {
                        const Icon = FEATURE_ICONS[index];
                        return (
                            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={title}>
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
                <SectionTitle title={t.placesTitle} subtitle={t.placesSubtitle} />
                <Grid container spacing={{ xs: 4, md: 6 }} sx={{ alignItems: "center" }}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Stack spacing={3}>
                            {t.places.map(([title, text]) => (
                                <Box key={title}>
                                    <Typography variant="h6" component="h3" sx={{ fontWeight: 700, color: "#81c784" }}>{title}</Typography>
                                    <Typography color="text.secondary">{text}</Typography>
                                </Box>
                            ))}
                        </Stack>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Box sx={{ position: "relative", aspectRatio: "16/10", borderRadius: 4, overflow: "hidden" }}>
                            <Image src={t.image} alt={t.imageAlt} fill style={{ objectFit: "cover" }} sizes="(max-width: 960px) 100vw, 50vw" />
                        </Box>
                    </Grid>
                </Grid>
            </Container>

            <StepsSection language="ar" />
            <PricingSection language="ar" source={slug} />

            <Container maxWidth="md" sx={section}>
                <SectionTitle title="أسئلة بتتكرر" subtitle="ولو عندك سؤال تاني، ابعتلنا على واتساب" />
                <Stack spacing={3}>
                    {t.faq.map(([question, answer]) => (
                        <Box key={question}>
                            <Typography variant="h6" component="h3" sx={{ fontWeight: 700 }}>{question}</Typography>
                            <Typography color="text.secondary" sx={{ lineHeight: 1.9 }}>{answer}</Typography>
                        </Box>
                    ))}
                </Stack>
            </Container>

            <ClosingSection language="ar" source={slug} />
        </MarketingShell>
    );
}
