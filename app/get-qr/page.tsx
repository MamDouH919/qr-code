import type { Metadata } from "next";

import SignupForm from "@/components/SignupForm";

export const metadata: Metadata = {
    title: "احصل على QR Code الخاص بك | أول شهر مجاناً",
    description: "اطلب صفحة QR احترافية لنشاطك وجرّبها أول شهر مجاناً. Get your own QR page, first month free.",
};

type Props = { searchParams: Promise<{ ref?: string; lang?: string }> };

export default async function GetQrPage({ searchParams }: Props) {
    const { ref, lang } = await searchParams;
    return <SignupForm initialLanguage={lang === "en" ? "en" : "ar"} reference={ref ?? ""} />;
}
