"use client";

import { useCallback, useLayoutEffect, useMemo, useState } from "react";
import { CacheProvider } from "@emotion/react";
import { CssBaseline, Stack, ThemeProvider } from "@mui/material";

import createEmotionCache from "@/lib/create-emotion-cache";
import getTheme from "@/lib/theme";
import type { BackendClient } from "@/lib/backend";

import AdSlot from "@/components/AdSlot";
import Apps from "@/components/Apps";
import AutoReplyWhatsapp from "@/components/AutoReplyWhatsapp";
import Description from "@/components/Description";
import GalleryCarousel from "@/components/FanceBox";
import PepoGallery from "@/components/PepoGallery";
import Footer from "@/components/Footer";
import PaymentMethods, { usablePayments } from "@/components/PaymentMethods";
import PromoBanner from "@/components/PromoBanner";
import LanguageIcon from "@/components/LanguageIcon";
import SaveContact from "@/components/AddToContact";
import SocialMediaLinks from "@/components/Social";
import BranchLocations from "@/components/_branches";
import {
    BackgroundContainer,
    BackgroundImage,
    Overlay,
    ProfileImage,
    ProfileImageContainer,
    ProfileName,
    Spacer,
} from "@/components/PageStyles";
import ReviewsSection, { hasReviewed, RatingHeader, type ReviewItem, type ReviewSummary } from "@/components/ReviewsSection";
import ReviewDialog, { type ReviewResult } from "@/components/ReviewDialog";
import DrDaliaForm from "./DrDaliaForm";
import ArabClinicReviewDialog from "./ArabClinicReviewDialog";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const ARABIC = /[؀-ۿ]/;

type Lang = "ar" | "en";

/** Text for the current language; a plain string is shown as it is. */
function pick(value: BackendClient["description"], language: Lang): string {
    if (typeof value === "string") return value;
    return (value?.[language] || value?.ar || value?.en || "") as string;
}

/**
 * The one landing page every client shares, drawn from what the dashboard stores.
 * Sections appear only when the client has content for them.
 */
export default function ClientLanding({ data, slug }: { data: BackendClient; slug: string }) {
    // Pages with Arabic content open right-to-left; English-only ones left-to-right.
    const startLanguage: Lang = useMemo(
        () => (ARABIC.test(`${data.name}${pick(data.description, "ar")}${data.role}`) || data.multiLanguage ? "ar" : "en"),
        [data],
    );
    const [ready, setReady] = useState(false);
    const [language, setLanguage] = useState<Lang>(startLanguage);
    // Reviews are open unless the dashboard switched them off; a missing flag means open.
    const reviewsEnabled = data.reviewsEnabled !== false;
    const [reviewsOpen, setReviewsOpen] = useState(reviewsEnabled);
    const [rating, setRating] = useState<ReviewSummary | null>(
        reviewsEnabled ? { average: 0, count: 0, distribution: [0, 0, 0, 0, 0], ...data.rating } : null,
    );
    const [reviewed, setReviewed] = useState(false);
    const [reviewDialog, setReviewDialog] = useState(false);
    const [ownReview, setOwnReview] = useState<ReviewItem | null>(null);

    const onReviewsLoad = useCallback((summary: ReviewSummary | null) => {
        setReviewsOpen(!!summary);
        if (summary) setRating(summary);
    }, []);

    const onReviewResult = useCallback((result: ReviewResult) => {
        if (result.status === "closed") return setReviewsOpen(false);
        setReviewed(true);
        if (result.status !== "created") return;
        const { review } = result;
        setOwnReview(review);
        setRating((current) => {
            const base = current ?? { average: 0, count: 0, distribution: [0, 0, 0, 0, 0] };
            const distribution = [...base.distribution];
            distribution[review.rating - 1] = (distribution[review.rating - 1] ?? 0) + 1;
            const count = base.count + 1;
            return { count, distribution, average: (base.average * base.count + review.rating) / count };
        });
    }, []);

    const dir = language === "ar" ? "rtl" : "ltr";
    const cache = useMemo(() => createEmotionCache(dir === "rtl"), [dir]);

    useLayoutEffect(() => {
        document.documentElement.setAttribute("dir", dir);
        setReviewed(hasReviewed(slug));
        setReady(true);
    }, [dir, slug]);

    const theme = useMemo(
        () => getTheme({ primaryColor: data.color, secondaryColor: data.secondColor || "#000", dir }),
        [data.color, data.secondColor, dir],
    );

    if (!ready) return null;

    const { logo, background, profileImage } = data.images;
    const cover = background ?? logo;
    const avatar = profileImage || logo;
    const phoneNumbers = data.branches.flatMap((b) => b.numbers.map((n) => n.number));
    const galleries = data.galleries.filter((g) => g.images.length > 0);
    const payments = usablePayments(data.paymentMethods);
    const hasApps = !!(data.apps?.ios || data.apps?.android);

    return (
        <CacheProvider value={cache}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {data.multiLanguage && (
                    <LanguageIcon handleChangeLanguage={setLanguage as (l: string) => void} language={language === "ar" ? "en" : "ar"} />
                )}

                <Stack spacing={0}>
                    <BackgroundContainer>
                        <BackgroundImage backgroundimage={cover}>
                            <Overlay />
                        </BackgroundImage>
                        <ProfileImageContainer>
                            <ProfileImage src={avatar} alt={data.name} />
                        </ProfileImageContainer>
                    </BackgroundContainer>
                    <Spacer />

                    <ProfileName>{data.name}</ProfileName>
                    {reviewsEnabled && reviewsOpen && (
                        <RatingHeader rating={rating} reviewed={reviewed} language={language} onRate={() => setReviewDialog(true)} />
                    )}

                    <Stack spacing={4} mt={4}>
                        {phoneNumbers.length > 0 && (
                            <SaveContact
                                links={data.socials.map((s) => s.link)}
                                name={data.name}
                                phoneNumbers={phoneNumbers}
                                photoUrl={logo || (siteUrl ? `${siteUrl}${data.id}/logo.webp` : "")}
                                role={data.role}
                            />
                        )}

                        <Description description={pick(data.description, language)} />
                        {slug === "dr-dalia" && <DrDaliaForm showPayment={payments.length === 0} />}
                        {slug === "arab-clinic" && <ArabClinicReviewDialog language={language} />}
                        {data.autoReplyWhatsapp && <AutoReplyWhatsapp language={language} number={data.autoReplyWhatsapp} />}

                        {payments.length > 0 && <PaymentMethods methods={payments} language={language} />}

                        {data.socials.length > 0 && <SocialMediaLinks links={data.socials} />}

                        {hasApps && <Apps ios={data.apps.ios ?? ""} android={data.apps.android ?? ""} />}

                        {galleries.length === 1 && (
                            <GalleryCarousel
                                images={galleries[0].images.map((src) => ({ thumb: src, full: src }))}
                                height={500}
                                title={galleries[0].title || undefined}
                            />
                        )}
                        {galleries.length > 1 && (
                            // id="" because the gallery images are already full URLs.
                            <PepoGallery id="" tabs={galleries.map((g) => ({ title: g.title, images: g.images }))} />
                        )}

                        {data.ads.map((ad) => (
                            <AdSlot key={ad.id} ad={ad} />
                        ))}

                        {data.branches.length > 0 && <BranchLocations branches={data.branches} splitCode={data.countryCode} />}

                        {reviewsEnabled && (
                            <ReviewsSection
                                slug={slug}
                                language={language}
                                summary={rating}
                                reviewed={reviewed}
                                ownReview={ownReview}
                                onLoad={onReviewsLoad}
                                onRate={() => setReviewDialog(true)}
                            />
                        )}

                        <PromoBanner slug={slug} name={data.name} category={data.category} />

                        <Footer slug={slug} />
                    </Stack>
                </Stack>

                {reviewsEnabled && (
                    <ReviewDialog
                        open={reviewDialog}
                        onClose={() => setReviewDialog(false)}
                        slug={slug}
                        language={language}
                        onResult={onReviewResult}
                    />
                )}
            </ThemeProvider>
        </CacheProvider>
    );
}
