"use client";

import { useState } from "react";
import { Box, Button, Card, CardContent, Container, Grid, Stack, TextField, Typography } from "@mui/material";
import { ArrowBack, CheckCircle, RemoveCircleOutline } from "@mui/icons-material";

import { ClosingSection, MarketingShell, PricingSection, SectionTitle, TopBar, section, signupHref } from "@/components/MarketingParts";
import QrDesigner, { type QrDesignerLabels } from "@/components/QrDesigner";

/** Stored with signup requests that start here. */
const SOURCE = "qr-generator";
const MAX_LENGTH = 1000;

const labels: QrDesignerLabels = {
    color: "اللون",
    color2: "اللون التاني",
    gradient: "لونين متدرّجين",
    background: "الخلفية",
    body: "شكل الكود",
    frame: "إطار الأركان",
    ball: "قلب الأركان",
    logo: "اللوجو في النص (اختياري)",
    addLogo: "حط اللوجو",
    changeLogo: "غيّر اللوجو",
    removeLogo: "شيل اللوجو",
    savedLogo: "",
    logoFailed: "الصورة دي ماتفتحتش. جرّب صورة PNG أو JPG.",
    size: "مقاس صورة الـ PNG بالبكسل",
    download: "نزّل",
    unreadable: "الألوان دي قريبة من بعض وممكن الموبايل مايقراش الكود. خلّي الكود أغمق والخلفية أفتح.",
    tooLong: "الرابط طويل على الـ QR. جرّب رابط أقصر.",
    downloadFailed: "الملف مانزلش. جرّب تاني.",
    empty: "اكتب الرابط والكود هيظهر هنا",
    previewAlt: "الـ QR Code بتاعك",
};

/** Adds https:// when it is missing. Empty when the text is not a web address. */
function toUrl(input: string): string {
    const text = input.trim();
    if (!text || /\s/.test(text)) return "";
    const full = /^[a-z][a-z\d+.-]*:\/\//i.test(text) ? text : `https://${text}`;
    if (!URL.canParse(full)) return "";
    const { protocol, hostname } = new URL(full);
    return /^https?:$/.test(protocol) && /[^.]\.[^.]/.test(hostname) ? full : "";
}

const COMPARISON: { title: string; paid: boolean; points: [boolean, string][] }[] = [
    {
        title: "QR مجاني لأي رابط",
        paid: false,
        points: [
            [true, "بيفتح الرابط على طول ومالوش تاريخ انتهاء"],
            [true, "بلونك واللوجو بتاعك"],
            [false, "لو الرابط اتغير لازم تطبع كود جديد"],
            [false, "مش هتعرف كام واحد عمل scan"],
        ],
    },
    {
        title: "صفحة QR باسم نشاطك",
        paid: true,
        points: [
            [true, "صفحة فيها أرقامك وعنوانك وصورك والسوشيال ميديا"],
            [true, "عدّل بياناتك في أي وقت والـ QR المطبوع زي ما هو"],
            [true, "اعرف كام واحد فتح صفحتك كل يوم"],
            [true, "إحنا اللي بنجهزها، وأول شهر مجاناً"],
        ],
    },
];

const FAQ: [string, string][] = [
    ["الـ QR ده مجاني فعلاً؟", "أيوه. من غير تسجيل ومن غير علامة مائية، وتقدر تستخدمه في شغلك وتطبعه زي ما تحب."],
    ["الـ QR بينتهي بعد مدة؟", "لأ. الكود فيه الرابط نفسه ومش بيعدّي علينا، فهيفضل شغال طول ما الرابط شغال."],
    ["أغيّر الرابط بعد ما أطبع؟", "في الكود المجاني لأ، لأن الرابط مكتوب جواه. لو محتاج تغيّر بياناتك بعد الطباعة، صفحة الـ QR بتاعتنا بتعمل كده."],
    ["أنهي ملف أبعته للمطبعة؟", "PDF أو SVG. الـ PDF مقاسه ١٠ × ١٠ سم، والـ SVG بيكبر لأي مقاس. وللسوشيال ميديا استخدم PNG."],
    ["إزاي أتأكد إن الكود بيتقري؟", "افتح كاميرا موبايلك وجرّبه على الشاشة قبل الطباعة، واطبع نسخة واحدة وجرّبها قبل الكمية. وماتطبعوش أصغر من ٢ سم."],
    ["بتحتفظوا بالرابط أو اللوجو؟", "لأ. الكود بيتعمل على جهازك، والرابط واللوجو مش بيتبعتوا لينا."],
];

export default function FreeQrPage() {
    const [input, setInput] = useState("");
    const [downloaded, setDownloaded] = useState(false);
    const url = toUrl(input);
    const invalid = input.trim() !== "" && !url;

    return (
        <MarketingShell language="ar">
            <Box component="header" sx={{ background: "linear-gradient(160deg, rgba(46, 125, 50, 0.35) 0%, transparent 65%)" }}>
                <Container maxWidth="lg">
                    <TopBar language="ar" />
                    <Stack spacing={2} sx={{ textAlign: "center", alignItems: "center", pt: { xs: 2, md: 4 }, pb: { xs: 4, md: 6 } }}>
                        <Typography component="h1" sx={{ fontWeight: 800, fontSize: { xs: "2.1rem", md: "3.25rem" }, lineHeight: 1.4 }}>
                            اعمل QR Code{" "}
                            <Box component="span" sx={{ color: "#81c784" }}>مجاناً</Box>
                        </Typography>
                        <Typography color="text.secondary" sx={{ maxWidth: 640, fontSize: { xs: "1.05rem", md: "1.2rem" }, lineHeight: 1.9 }}>
                            حط الرابط، اختار اللون والشكل، وضيف اللوجو. نزّله جاهز للطباعة من غير تسجيل.
                        </Typography>
                    </Stack>
                </Container>
            </Box>

            <Container maxWidth="lg" sx={{ pb: { xs: 6, md: 8 } }}>
                <QrDesigner text={url} fileName="qr-code" labels={labels} onDownload={() => setDownloaded(true)}>
                    <TextField
                        label="الرابط"
                        placeholder="https://"
                        type="url"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        error={invalid}
                        helperText={invalid ? "اكتب رابط صحيح، زي example.com" : "موقعك، صفحة فيسبوك أو إنستجرام، لوكيشن، أو أي رابط"}
                        slotProps={{ htmlInput: { dir: "ltr", maxLength: MAX_LENGTH, autoComplete: "off" } }}
                        fullWidth
                    />
                </QrDesigner>

                <Card sx={{ mt: 3, border: 1, borderColor: "primary.main" }} role={downloaded ? "status" : undefined}>
                    <CardContent component={Stack} direction={{ xs: "column", sm: "row" }} useFlexGap sx={{ gap: 2, alignItems: "center", justifyContent: "space-between", p: 3 }}>
                        <Box>
                            <Typography component="p" sx={{ fontWeight: 800, fontSize: "1.15rem" }}>
                                {downloaded ? "الكود نزل. عايزه يعمل أكتر من كده؟" : "الكود ده بيفتح رابط واحد ثابت"}
                            </Typography>
                            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                                خد صفحة باسم نشاطك، تعدّلها بعد الطباعة وتعرف كام واحد فتحها. أول شهر مجاناً.
                            </Typography>
                        </Box>
                        <Button variant="contained" size="large" component="a" href={signupHref("ar", SOURCE)} endIcon={<ArrowBack />} sx={{ fontWeight: 800, flexShrink: 0 }}>
                            ابدأ شهرك المجاني
                        </Button>
                    </CardContent>
                </Card>
            </Container>

            <Container maxWidth="lg" sx={section}>
                <SectionTitle title="أنهي واحد يناسبك؟" subtitle="المجاني كفاية لرابط ثابت، والصفحة لنشاطك" />
                <Grid container spacing={3} sx={{ justifyContent: "center" }}>
                    {COMPARISON.map(({ title, paid, points }) => (
                        <Grid size={{ xs: 12, md: 5 }} key={title}>
                            <Card sx={{ height: "100%", border: 2, borderColor: paid ? "primary.main" : "divider" }}>
                                <CardContent sx={{ p: 3 }}>
                                    <Typography variant="h6" component="h3" sx={{ fontWeight: 800, mb: 2 }}>{title}</Typography>
                                    <Stack spacing={1.5}>
                                        {points.map(([good, text]) => (
                                            <Stack key={text} direction="row" useFlexGap sx={{ gap: 1 }}>
                                                {good ? <CheckCircle sx={{ fontSize: 20, mt: 0.4, color: "#81c784" }} /> : <RemoveCircleOutline sx={{ fontSize: 20, mt: 0.4, color: "text.secondary" }} />}
                                                <Typography color={good ? "text.primary" : "text.secondary"}>{text}</Typography>
                                            </Stack>
                                        ))}
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Container>

            <PricingSection language="ar" source={SOURCE} />

            <Container maxWidth="md" sx={section}>
                <SectionTitle title="أسئلة بتتكرر" subtitle="عن الـ QR المجاني" />
                <Stack spacing={3}>
                    {FAQ.map(([question, answer]) => (
                        <Box key={question}>
                            <Typography variant="h6" component="h3" sx={{ fontWeight: 700 }}>{question}</Typography>
                            <Typography color="text.secondary" sx={{ lineHeight: 1.9 }}>{answer}</Typography>
                        </Box>
                    ))}
                </Stack>
            </Container>

            <ClosingSection language="ar" source={SOURCE} />
        </MarketingShell>
    );
}
