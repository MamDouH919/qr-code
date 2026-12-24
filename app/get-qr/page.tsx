import type { Metadata } from "next";

import SignupForm from "@/components/SignupForm";
import { isPlanId } from "@/lib/plans";
import { SITE_URL } from "@/lib/site";

const title = "احصل على QR Code الخاص بك | أول شهر مجاناً";
const description = "اطلب صفحة QR احترافية لنشاطك وجرّبها أول شهر مجاناً. Get your own QR page, first month free.";
const url = `${SITE_URL}/get-qr`;

export const metadata: Metadata = {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title, description, siteName: "Mountain QR", locale: "ar_EG", images: ["/mountain/web-app-manifest-512x512.png"] },
    twitter: { card: "summary", title, description, images: ["/mountain/web-app-manifest-512x512.png"] },
};

type Props = { searchParams: Promise<{ ref?: string; lang?: string; plan?: string }> };

export default async function GetQrPage({ searchParams }: Props) {
    const { ref, lang, plan } = await searchParams;
    return <SignupForm initialLanguage={lang === "en" ? "en" : "ar"} reference={ref ?? ""} initialPlan={isPlanId(plan) ? plan : undefined} />;
}
