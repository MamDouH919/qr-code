"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Box, Button, Container, Paper, Stack, Typography } from "@mui/material";
import {
    AccountBalanceOutlined,
    AccountBalanceWalletOutlined,
    ContentCopyRounded,
    DoneRounded,
    LinkRounded,
    OpenInNewRounded,
} from "@mui/icons-material";

import type { BackendPaymentMethod } from "@/lib/backend";

type Lang = "ar" | "en";

const TEXT = {
    ar: {
        title: "طرق الدفع",
        hint: "انسخ الرقم وحوّل من تطبيقك",
        copy: "نسخ",
        copied: "تم النسخ",
        pay: "ادفع الآن",
    },
    en: {
        title: "Payment methods",
        hint: "Copy the number and pay from your app",
        copy: "Copy",
        copied: "Copied",
        pay: "Pay now",
    },
};

const METHODS: Record<string, { ar: string; en: string; color: string }> = {
    instapay: { ar: "إنستاباي", en: "InstaPay", color: "#5B2D8E" },
    vodafone_cash: { ar: "فودافون كاش", en: "Vodafone Cash", color: "#E60000" },
    orange_cash: { ar: "أورنج كاش", en: "Orange Cash", color: "#FF7900" },
    etisalat_cash: { ar: "اتصالات كاش", en: "e& Cash", color: "#719E19" },
    we_pay: { ar: "وي باي", en: "WE Pay", color: "#7B2D8B" },
    bank: { ar: "تحويل بنكي", en: "Bank transfer", color: "#1F6FB2" },
    link: { ar: "دفع أونلاين", en: "Pay online", color: "#0F8A6D" },
};

const isHttpUrl = (url?: string) => !!url && /^https?:\/\//i.test(url);

/** Methods this page knows how to show and that have something to pay to. */
export const usablePayments = (methods?: BackendPaymentMethod[]) =>
    (methods ?? []).filter((m) => METHODS[m.type] && (m.value || isHttpUrl(m.link)));

function MethodIcon({ type, color }: { type: string; color: string }) {
    const isInstaPay = type === "instapay";
    const Icon = type === "bank" ? AccountBalanceOutlined : type === "link" ? LinkRounded : AccountBalanceWalletOutlined;
    return (
        <Box
            aria-hidden
            sx={{
                width: 48,
                height: 48,
                borderRadius: 2.5,
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                overflow: "hidden",
                color: "#fff",
                bgcolor: isInstaPay ? "#fff" : color,
            }}
        >
            {isInstaPay ? <Image src="/instaPay.webp" alt="" fill sizes="48px" style={{ objectFit: "contain", padding: 4 }} /> : <Icon />}
        </Box>
    );
}

/** The client's own payment details. Visitors copy them or open the link; nothing is charged here. */
export default function PaymentMethods({ methods, language }: { methods: BackendPaymentMethod[]; language: Lang }) {
    const text = TEXT[language];
    const [copied, setCopied] = useState<number | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout>>();

    useEffect(() => () => clearTimeout(timer.current), []);

    const copy = async (value: string, index: number) => {
        try {
            await navigator.clipboard.writeText(value);
        } catch {
            return; // Clipboard blocked: the number stays selectable on the page.
        }
        setCopied(index);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(null), 2000);
    };

    return (
        <Box component="section" aria-labelledby="payment-title">
            <Container>
                <Box sx={{ textAlign: "center", mb: 2 }}>
                    <Typography id="payment-title" variant="h5" component="h2" sx={{ fontWeight: 700 }}>
                        {text.title}
                    </Typography>
                    {methods.some((m) => m.value) && (
                        <Typography variant="body2" color="text.secondary">
                            {text.hint}
                        </Typography>
                    )}
                </Box>

                <Stack spacing={1.5}>
                    {methods.map((m, i) => {
                        const info = METHODS[m.type];
                        const isCopied = copied === i;
                        return (
                            <Paper key={i} sx={{ p: 2, borderRadius: 2, borderColor: "divider" }}>
                                <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                                    <MethodIcon type={m.type} color={info.color} />
                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                        <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: "anywhere" }}>
                                            {m.label || info[language]}
                                        </Typography>
                                        {m.value && (
                                            // <bdi dir="ltr"> keeps numbers and addresses readable inside the Arabic layout.
                                            <Typography sx={{ fontWeight: 700, fontSize: "1.05rem", overflowWrap: "anywhere", userSelect: "all" }}>
                                                <bdi dir="ltr">{m.value}</bdi>
                                            </Typography>
                                        )}
                                        {m.holder && (
                                            <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: "anywhere" }}>
                                                {m.holder}
                                            </Typography>
                                        )}
                                    </Box>
                                    {m.value && (
                                        <Button
                                            variant="outlined"
                                            color={isCopied ? "success" : "inherit"}
                                            onClick={() => copy(m.value, i)}
                                            aria-label={`${isCopied ? text.copied : text.copy} ${m.label || info[language]}`}
                                            startIcon={isCopied ? <DoneRounded /> : <ContentCopyRounded />}
                                            sx={{ flexShrink: 0, minHeight: 44, borderRadius: 2, fontWeight: 600, textTransform: "none", whiteSpace: "nowrap" }}
                                        >
                                            {isCopied ? text.copied : text.copy}
                                        </Button>
                                    )}
                                </Stack>
                                {isHttpUrl(m.link) && (
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        href={m.link!}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        endIcon={<OpenInNewRounded />}
                                        sx={{
                                            mt: 1.5,
                                            minHeight: 44,
                                            borderRadius: 2,
                                            fontWeight: 700,
                                            textTransform: "none",
                                            color: "#fff",
                                            bgcolor: info.color,
                                            "&:hover": { bgcolor: info.color, filter: "brightness(1.1)" },
                                        }}
                                    >
                                        {text.pay}
                                    </Button>
                                )}
                            </Paper>
                        );
                    })}
                </Stack>
                <Box role="status" sx={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clipPath: "inset(50%)" }}>
                    {copied !== null ? text.copied : ""}
                </Box>
            </Container>
        </Box>
    );
}
