"use client";

/**
 * The QR design controls, preview and downloads, without any text of its own.
 * Kept identical in qr-code/components and qr-backend/dashboard/src/components, except for the path of the last import.
 */
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Alert, Box, Button, ButtonBase, Card, CardContent, FormControlLabel, Grid, Stack, Switch, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { Download, Image as ImageIcon } from "@mui/icons-material";

import {
    BALL_SHAPES,
    BODY_SHAPES,
    DEFAULT_DESIGN,
    FRAME_SHAPES,
    ballSample,
    bodySample,
    frameSample,
    isReadable,
    layoutQr,
    qrFile,
    readLogo,
    svgDataUrl,
    type QrDesign,
    type QrFormat,
    type QrLogo,
} from "@/lib/qr-design";

export type QrDesignerLabels = {
    color: string;
    color2: string;
    gradient: string;
    background: string;
    body: string;
    frame: string;
    ball: string;
    logo: string;
    addLogo: string;
    changeLogo: string;
    removeLogo: string;
    savedLogo: string;
    logoFailed: string;
    size: string;
    download: string;
    unreadable: string;
    tooLong: string;
    downloadFailed: string;
    /** Shown in the preview box while there is no link. */
    empty: string;
    previewAlt: string;
};

type Props = {
    /** Empty = nothing to encode yet. */
    text: string;
    fileName: string;
    labels: QrDesignerLabels;
    /** Fields above the design controls. */
    children?: ReactNode;
    /** A logo that is used right away; must be readable from this page (CORS). */
    logoUrl?: string;
    /** Remembers the design in this browser. */
    storageKey?: string;
    onDownload?: () => void;
};

const SIZES = [1024, 2048, 4096];
/** Filled, so the choice is clear on the dark site and the light dashboard. */
const SELECTED = { "& .MuiToggleButton-root.Mui-selected, & .MuiToggleButton-root.Mui-selected:hover": { bgcolor: "primary.main", color: "#fff" } };
const HEX = /^#[0-9a-f]{6}$/i;

function readStored(key?: string): QrDesign {
    if (!key) return DEFAULT_DESIGN;
    try {
        const saved = { ...DEFAULT_DESIGN, ...JSON.parse(localStorage.getItem(key) ?? "{}") } as QrDesign;
        const valid =
            HEX.test(saved.color) &&
            (saved.color2 === "" || HEX.test(saved.color2)) &&
            HEX.test(saved.background) &&
            BODY_SHAPES.includes(saved.body) &&
            FRAME_SHAPES.includes(saved.frame) &&
            BALL_SHAPES.includes(saved.ball);
        return valid ? saved : DEFAULT_DESIGN;
    } catch {
        return DEFAULT_DESIGN;
    }
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
    return (
        <Stack component="label" direction="row" useFlexGap sx={{ alignItems: "center", gap: 1, cursor: "pointer" }}>
            <Box
                component="input"
                type="color"
                value={value}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
                sx={{ width: 44, height: 36, p: 0.25, border: 1, borderColor: "divider", borderRadius: 1, bgcolor: "transparent", cursor: "pointer" }}
            />
            <Typography variant="body2">{label}</Typography>
        </Stack>
    );
}

type ShapesProps<T extends string> = { label: string; value: T; options: { shape: T; path: string }[]; onChange: (value: T) => void };

const samples = <T extends string>(shapes: T[], sample: (shape: T) => string) => shapes.map((shape) => ({ shape, path: sample(shape) }));
const BODIES = samples(BODY_SHAPES, bodySample);
const FRAMES = samples(FRAME_SHAPES, frameSample);
const BALLS = samples(BALL_SHAPES, ballSample);

function Shapes<T extends string>({ label, value, options, onChange }: ShapesProps<T>) {
    return (
        <Box role="group" aria-label={label}>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>{label}</Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(48px, 1fr))", gap: 1 }}>
                {options.map(({ shape, path }, index) => (
                    <ButtonBase
                        key={shape}
                        aria-label={`${label} ${index + 1}`}
                        aria-pressed={shape === value}
                        onClick={() => onChange(shape)}
                        sx={{
                            aspectRatio: "1",
                            p: "16%",
                            borderRadius: 1.5,
                            bgcolor: "#fff",
                            color: "#111",
                            outline: "solid",
                            outlineWidth: shape === value ? 3 : 1,
                            outlineColor: (theme) => (shape === value ? theme.palette.primary.main : theme.palette.divider),
                            "&:hover": { bgcolor: "#eef5ef" },
                            "&.Mui-focusVisible": { outlineWidth: 3, outlineColor: "#1976d2" },
                        }}
                    >
                        <svg viewBox="0 0 7 7" width="100%" height="100%" fill="currentColor" aria-hidden="true"><path d={path} /></svg>
                    </ButtonBase>
                ))}
            </Box>
        </Box>
    );
}

export default function QrDesigner({ text, fileName, labels, children, logoUrl, storageKey, onDownload }: Props) {
    const [design, setDesign] = useState<QrDesign>(DEFAULT_DESIGN);
    const [logo, setLogo] = useState<QrLogo | null>(null);
    const [size, setSize] = useState(SIZES[0]);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const input = useRef<HTMLInputElement>(null);
    // Counts logo choices, so a slow load never replaces a newer one.
    const logoTurn = useRef(0);

    useEffect(() => setDesign(readStored(storageKey)), [storageKey]);

    const change = (part: Partial<QrDesign>) => {
        const next = { ...design, ...part };
        setDesign(next);
        if (!storageKey) return;
        try {
            localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
            /* storage blocked: the design just is not remembered */
        }
    };

    const useLogo = async (load: () => Promise<Blob>) => {
        const turn = ++logoTurn.current;
        setError("");
        try {
            const next = await readLogo(await load());
            if (turn === logoTurn.current) setLogo(next);
        } catch {
            if (turn === logoTurn.current) setError(labels.logoFailed);
        }
    };
    const loadSaved = () =>
        useLogo(async () => {
            const res = await fetch(logoUrl!);
            if (!res.ok) throw new Error(String(res.status));
            return res.blob();
        });
    const removeLogo = () => {
        logoTurn.current++;
        setLogo(null);
        setError("");
    };

    useEffect(() => {
        removeLogo();
        if (logoUrl) loadSaved();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [logoUrl]);

    const { preview, tooLong } = useMemo(() => {
        if (!text) return { preview: "", tooLong: false };
        try {
            return { preview: svgDataUrl(layoutQr(text, design, logo).svg), tooLong: false };
        } catch {
            return { preview: "", tooLong: true };
        }
    }, [text, design, logo]);

    const download = async (format: QrFormat) => {
        setBusy(true);
        setError("");
        try {
            const url = URL.createObjectURL(await qrFile(format, text, design, logo, size));
            const a = document.createElement("a");
            a.href = url;
            a.download = `${fileName}.${format}`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 10_000);
            onDownload?.();
        } catch {
            setError(labels.downloadFailed);
        } finally {
            setBusy(false);
        }
    };

    return (
        <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 7 }}>
                <Card>
                    <CardContent component={Stack} spacing={3} sx={{ p: { xs: 2, sm: 3 } }}>
                        {children}

                        <Box>
                            <Stack direction="row" useFlexGap sx={{ flexWrap: "wrap", alignItems: "center", columnGap: 3, rowGap: 1.5 }}>
                                <ColorField label={labels.color} value={design.color} onChange={(color) => change({ color })} />
                                {design.color2 && <ColorField label={labels.color2} value={design.color2} onChange={(color2) => change({ color2 })} />}
                                <ColorField label={labels.background} value={design.background} onChange={(background) => change({ background })} />
                            </Stack>
                            <FormControlLabel
                                sx={{ mt: 1 }}
                                control={<Switch checked={!!design.color2} onChange={(e) => change({ color2: e.target.checked ? "#1b5e20" : "" })} />}
                                label={labels.gradient}
                            />
                        </Box>

                        <Shapes label={labels.body} value={design.body} options={BODIES} onChange={(body) => change({ body })} />
                        <Shapes label={labels.frame} value={design.frame} options={FRAMES} onChange={(frame) => change({ frame })} />
                        <Shapes label={labels.ball} value={design.ball} options={BALLS} onChange={(ball) => change({ ball })} />

                        <Box>
                            <Typography variant="body2" sx={{ mb: 0.75, fontWeight: 600 }}>{labels.logo}</Typography>
                            <Stack direction="row" useFlexGap sx={{ flexWrap: "wrap", gap: 1 }}>
                                <Button variant="outlined" color="inherit" startIcon={<ImageIcon />} onClick={() => input.current?.click()}>
                                    {logo ? labels.changeLogo : labels.addLogo}
                                </Button>
                                {!logo && logoUrl && <Button color="inherit" onClick={loadSaved}>{labels.savedLogo}</Button>}
                                {logo && <Button color="inherit" onClick={removeLogo}>{labels.removeLogo}</Button>}
                            </Stack>
                            <input
                                ref={input}
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                hidden
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    e.target.value = "";
                                    if (file) useLogo(async () => file);
                                }}
                            />
                        </Box>
                    </CardContent>
                </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 5 }}>
                <Card sx={{ position: { md: "sticky" }, top: { md: 80 } }}>
                    <CardContent component={Stack} spacing={2} sx={{ p: { xs: 2, sm: 3 } }}>
                        <Box sx={{ width: "100%", maxWidth: 340, mx: "auto !important", aspectRatio: "1", borderRadius: 2, overflow: "hidden", display: "grid", placeItems: "center", bgcolor: preview ? undefined : "action.hover" }}>
                            {preview ? (
                                <img src={preview} alt={labels.previewAlt} style={{ width: "100%", height: "100%", display: "block" }} />
                            ) : (
                                <Typography color="text.secondary" sx={{ p: 3, textAlign: "center" }}>{tooLong ? labels.tooLong : labels.empty}</Typography>
                            )}
                        </Box>
                        {preview && !isReadable(design) && <Alert severity="warning">{labels.unreadable}</Alert>}
                        {error && <Alert severity="error">{error}</Alert>}
                        <Box>
                            <Typography variant="body2" sx={{ mb: 0.75, fontWeight: 600 }}>{labels.size}</Typography>
                            <ToggleButtonGroup exclusive fullWidth size="small" sx={SELECTED} value={size} aria-label={labels.size} onChange={(_, next: number | null) => next && setSize(next)}>
                                {SIZES.map((value) => (
                                    <ToggleButton key={value} value={value}>{value}</ToggleButton>
                                ))}
                            </ToggleButtonGroup>
                        </Box>
                        <Button variant="contained" size="large" startIcon={<Download />} disabled={!preview || busy} onClick={() => download("png")}>
                            {labels.download} PNG
                        </Button>
                        <Stack direction="row" useFlexGap sx={{ gap: 1 }}>
                            <Button fullWidth variant="outlined" color="inherit" disabled={!preview || busy} onClick={() => download("pdf")}>PDF</Button>
                            <Button fullWidth variant="outlined" color="inherit" disabled={!preview || busy} onClick={() => download("svg")}>SVG</Button>
                        </Stack>
                    </CardContent>
                </Card>
            </Grid>
        </Grid>
    );
}
