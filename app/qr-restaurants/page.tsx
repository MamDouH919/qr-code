import { IndustryPage, industryMetadata } from "@/lib/industry-page";

export const metadata = industryMetadata("qr-restaurants");

/** The examples come from the dashboard, so they are read per request (cached for 30 seconds). */
export const dynamic = "force-dynamic";

export default function Page() {
    return <IndustryPage slug="qr-restaurants" />;
}
