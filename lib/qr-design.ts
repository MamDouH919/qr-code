/**
 * Draws styled QR codes: colors, gradient, module and corner shapes, logo in the middle.
 * Kept identical in qr-code/lib/qr-design.ts and qr-backend/dashboard/src/qrDesign.ts.
 */
import QRCode from "qrcode";

export type QrDesign = {
    color: string;
    /** Second gradient color; empty = one flat color. */
    color2: string;
    background: string;
    body: BodyShape;
    /** Outer ring of the three corner squares. */
    frame: FrameShape;
    /** Middle of the three corner squares. */
    ball: BallShape;
};

/** A loaded logo: a PNG data URL and its width / height. */
export type QrLogo = { src: string; ratio: number };

export const DEFAULT_DESIGN: QrDesign = { color: "#000000", color2: "", background: "#ffffff", body: "square", frame: "square", ball: "square" };

/** White border in modules. Scanners need it to find the code. */
const QUIET = 4;
/** Side of the logo's square as a share of the code. Hides about 5% of it; level H recovers up to 30%. */
const LOGO_SHARE = 0.22;

const n = (value: number) => String(Math.round(value * 1000) / 1000);

// --- Shapes -----------------------------------------------------------------
// A contour is a start point and its segments: [x, y] is a line, six numbers are a curve.
// Everything is drawn clockwise and filled non-zero, so shapes may overlap; holes are reversed.

type Segment = [number, number] | [number, number, number, number, number, number];
type Contour = { start: [number, number]; segments: Segment[] };
type Corner = "round" | "cut" | "in";
/** Top-left, top-right, bottom-right, bottom-left. */
type Sizes = [number, number, number, number];

const K = 0.5523; // circle approximated by curves
const all = (size: number): Sizes => [size, size, size, size];

/** A rectangle with its own size for every corner: rounded, cut off, or scooped in. */
function box(x: number, y: number, w: number, h: number, sizes: Sizes = all(0), kind: Corner = "round"): Contour {
    // Per corner: the corner itself, the direction it is entered from, the direction it is left to.
    const corners: [number, number, number, number, number, number][] = [
        [x, y, 0, 1, 1, 0],
        [x + w, y, -1, 0, 0, 1],
        [x + w, y + h, 0, -1, -1, 0],
        [x, y + h, 1, 0, 0, -1],
    ];
    const segments: Segment[] = [];
    corners.forEach(([cx, cy, ix, iy, ox, oy], i) => {
        const s = sizes[i];
        const [ax, ay, bx, by] = [cx + ix * s, cy + iy * s, cx + ox * s, cy + oy * s];
        segments.push([ax, ay]);
        if (!s) return;
        const c = s * K;
        if (kind === "cut") segments.push([bx, by]);
        else if (kind === "round") segments.push([ax - ix * c, ay - iy * c, bx - ox * c, by - oy * c, bx, by]);
        else segments.push([ax + ox * c, ay + oy * c, bx + ix * c, by + iy * c, bx, by]);
    });
    const last = segments[segments.length - 1];
    return { start: [last[last.length - 2], last[last.length - 1]] as [number, number], segments };
}

const circle = (cx: number, cy: number, r: number) => box(cx - r, cy - r, 2 * r, 2 * r, all(r));
const polygon = (...points: [number, number][]): Contour => ({ start: points[0], segments: points.slice(1) });

function reverse({ start, segments }: Contour): Contour {
    const ends: [number, number][] = [start, ...segments.map((s) => s.slice(-2) as [number, number])];
    const back = segments.map((s, i): Segment => (s.length === 2 ? ends[i] : [s[2], s[3], s[0], s[1], ...ends[i]])).reverse();
    return { start: ends[ends.length - 1], segments: back };
}

/** A square turned a little, by an angle that looks random but never changes. */
function tilted(cx: number, cy: number, size: number, seed: number): Contour {
    const angle = ((((seed * 37) % 11) - 5) / 5) * 0.16;
    const [c, s] = [(Math.cos(angle) * size) / 2, (Math.sin(angle) * size) / 2];
    return polygon([cx - c + s, cy - s - c], [cx + c + s, cy + s - c], [cx + c - s, cy + s + c], [cx - c - s, cy - s + c]);
}

/** Four points with sides curved inwards; `waist` is how far the sides stay from the centre. */
function star(cx: number, cy: number, r: number, waist: number): Contour {
    const tips: [number, number][] = [[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]];
    const side = (i: number): Segment => {
        const [to, dx, dy] = [tips[(i + 1) % 4], [1, 1, -1, -1][i] * waist, [-1, 1, 1, -1][i] * waist];
        return [cx + dx, cy + dy, cx + dx, cy + dy, ...to];
    };
    return { start: tips[0], segments: [0, 1, 2, 3].map(side) };
}

/** A square whose edge goes in and out in teeth. */
function zigzag(at: number, size: number, teeth: number, depth: number): Contour {
    const step = size / teeth;
    const points: [number, number][] = [];
    for (let side = 0; side < 4; side++) {
        for (let i = 0; i < teeth; i++) {
            for (const [along, inset] of [[i * step, depth], [(i + 0.5) * step, 0]]) {
                const a = Math.max(along, i ? 0 : depth);
                points.push(([[a, inset], [size - inset, a], [size - a, size - inset], [inset, size - a]] as [number, number][])[side].map((v) => v + at) as [number, number]);
            }
        }
    }
    return polygon(...points);
}

/** Circles along the edge of a square, for a scalloped outline. */
function bumps(at: number, size: number, perSide: number, r: number): Contour[] {
    const step = size / perSide;
    return Array.from({ length: perSide }, (_, i) => i * step).flatMap((d) => [
        circle(at + d, at, r), circle(at + size, at + d, r), circle(at + size - d, at + size, r), circle(at, at + size - d, r),
    ]);
}

/** The 24 modules of the ring, as centre points. */
const RING = Array.from({ length: 49 }, (_, i) => [i % 7, Math.floor(i / 7)]).filter(([x, y]) => x % 6 === 0 || y % 6 === 0).map(([x, y]) => [x + 0.5, y + 0.5]);
const NINE = Array.from({ length: 9 }, (_, i) => [(i % 3) + 2.5, Math.floor(i / 3) + 2.5]);
const ring = (outer: Contour, inner: Contour) => [outer, reverse(inner)];
const BAND = () => ring(box(0.38, 0.38, 6.24, 6.24), box(0.62, 0.62, 5.76, 5.76));
/** A ring one module thick, with the same corners inside and out. */
const evenRing = ({ sizes, kind = "round" }: { sizes: Sizes; kind?: Corner }, side = 7) => {
    const outer = sizes.map((s) => (s * side) / 7) as Sizes;
    const inner = outer.map((s) => (kind === "in" ? s : Math.max(0, s - (kind === "cut" ? 0.6 : 1)))) as Sizes;
    return ring(box(0, 0, side, side, outer, kind), box(1, 1, side - 2, side - 2, inner, kind));
};

const EVEN_FRAMES = {
    square: { sizes: all(0) },
    soft: { sizes: all(1.5) },
    rounded: { sizes: all(2.4) },
    circle: { sizes: all(3.5) },
    drop: { sizes: [2.4, 2.4, 0, 2.4] },
    leaf: { sizes: [2.2, 0, 2.2, 0] },
    leafTurned: { sizes: [0, 2.2, 0, 2.2] },
    corner: { sizes: [2.6, 0, 0, 0] },
    octagon: { sizes: all(1.8), kind: "cut" },
    notched: { sizes: all(0.8), kind: "in" },
} satisfies Record<string, { sizes: Sizes; kind?: Corner }>;

// Drawn for the top-left corner, in a 7 × 7 square; the other two corners are mirrored.
const FANCY_FRAMES = {
    slanted: () =>
        ring(polygon([0, 0], [6.9, 0.35], [7, 7], [0.4, 7]), polygon([1.1, 1.1], [5.92, 1.3], [6, 6], [1.35, 6])),
    // The band behind the pieces keeps the ring closed: scanners look for unbroken corners.
    dots: () => [...BAND(), ...RING.map(([x, y]) => circle(x, y, 0.5))],
    mosaic: () => [...BAND(), ...RING.map(([x, y], i) => tilted(x, y, 0.96, i + 3))],
    scalloped: () => [...ring(box(0.28, 0.28, 6.44, 6.44), box(1, 1, 5, 5)), ...bumps(0.28, 6.44, 11, 0.28)],
    jagged: () => ring(zigzag(0, 7, 10, 0.32), box(1, 1, 5, 5)),
} satisfies Record<string, () => Contour[]>;

const isEven = (shape: FrameShape): shape is keyof typeof EVEN_FRAMES => shape in EVEN_FRAMES;
const frameContours = (shape: FrameShape) => (isEven(shape) ? evenRing(EVEN_FRAMES[shape]) : FANCY_FRAMES[shape]());

const BALLS = {
    square: () => [box(2, 2, 3, 3)],
    soft: () => [box(2, 2, 3, 3, all(0.6))],
    rounded: () => [box(2, 2, 3, 3, all(1))],
    circle: () => [box(2, 2, 3, 3, all(1.5))],
    drop: () => [box(2, 2, 3, 3, [1.2, 1.2, 0, 1.2])],
    leaf: () => [box(2, 2, 3, 3, [1.2, 0, 1.2, 0])],
    leafTurned: () => [box(2, 2, 3, 3, [0, 1.2, 0, 1.2])],
    corner: () => [box(2, 2, 3, 3, [1.2, 0, 0, 0])],
    octagon: () => [box(2, 2, 3, 3, all(0.8), "cut")],
    cut: () => [box(2, 2, 3, 3, [0, 1.1, 0, 1.1], "cut")],
    notched: () => [box(2, 2, 3, 3, all(0.6), "in")],
    slanted: () => [polygon([1.95, 1.95], [4.9, 2.25], [5, 5], [2.25, 5])],
    clover: () => [box(2.4, 2.4, 2.2, 2.2), ...NINE.map(([x, y]) => circle(x, y, 0.53))],
    // The inner box closes the gaps between the bars; thin gaps in the centre make some scanners miss the corner.
    columns: () => [box(2.2, 2.4, 2.6, 2.2), ...[2, 3, 4].map((x) => box(x, 2, 1, 3, all(0.5)))],
    rows: () => [box(2.4, 2.2, 2.2, 2.6), ...[2, 3, 4].map((y) => box(2, y, 3, 1, all(0.5)))],
    pillow: (): Contour[] => [{ start: [2, 2], segments: [[3, 2.35, 4, 2.35, 5, 2], [4.65, 3, 4.65, 4, 5, 5], [4, 4.65, 3, 4.65, 2, 5], [2.35, 4, 2.35, 3, 2, 2]] }],
    mosaic: () => [box(2.4, 2.4, 2.2, 2.2), ...NINE.map(([x, y], i) => tilted(x, y, 0.95, i + 2))],
    jagged: () => [zigzag(2, 3, 6, 0.22)],
} satisfies Record<string, () => Contour[]>;

/** Modules that join their neighbours: only corners that touch nothing are shaped. */
const JOINED = {
    square: { sizes: all(0), kind: "round" },
    soft: { sizes: all(0.28), kind: "round" },
    rounded: { sizes: all(0.5), kind: "round" },
    leaf: { sizes: [0.5, 0, 0.5, 0], kind: "round" },
    leafTurned: { sizes: [0, 0.5, 0, 0.5], kind: "round" },
    chamfer: { sizes: all(0.28), kind: "cut" },
    gem: { sizes: all(0.5), kind: "cut" },
    slant: { sizes: [0.5, 0, 0.5, 0], kind: "cut" },
    slantTurned: { sizes: [0, 0.5, 0, 0.5], kind: "cut" },
    notched: { sizes: all(0.32), kind: "in" },
} satisfies Record<string, { sizes: Sizes; kind: Corner }>;

/** Modules that stand on their own. */
const LOOSE = {
    dots: (x, y) => circle(x + 0.5, y + 0.5, 0.46),
    smallDots: (x, y) => circle(x + 0.5, y + 0.5, 0.4),
    tiles: (x, y) => box(x + 0.09, y + 0.09, 0.82, 0.82),
    mosaic: (x, y) => tilted(x + 0.5, y + 0.5, 0.9, x * 5 + y * 3),
    diamonds: (x, y) => box(x, y, 1, 1, all(0.5), "cut"),
    stars: (x, y) => star(x + 0.5, y + 0.5, 0.58, 0.2),
} satisfies Record<string, (x: number, y: number) => Contour>;

export type BodyShape = keyof typeof JOINED | keyof typeof LOOSE | "columns" | "rows";
export type FrameShape = keyof typeof EVEN_FRAMES | keyof typeof FANCY_FRAMES;
export type BallShape = keyof typeof BALLS;

export const BODY_SHAPES: BodyShape[] = [
    "square", "soft", "rounded", "dots", "smallDots", "rows", "columns", "leaf", "leafTurned",
    "chamfer", "gem", "slant", "slantTurned", "notched", "tiles", "mosaic", "diamonds", "stars",
];
export const FRAME_SHAPES = [...Object.keys(EVEN_FRAMES), ...Object.keys(FANCY_FRAMES)] as FrameShape[];
export const BALL_SHAPES = Object.keys(BALLS) as BallShape[];

function toPath(contours: Contour[], place: (x: number, y: number) => [number, number] = (x, y) => [x, y]) {
    const points = (values: number[]) => {
        let text = "";
        for (let i = 0; i < values.length; i += 2) text += place(values[i], values[i + 1]).map(n).join(" ") + " ";
        return text.trimEnd();
    };
    return contours.map(({ start, segments }) => `M${points(start)}${segments.map((s) => (s.length === 2 ? "L" : "C") + points(s)).join("")}Z`).join("");
}

type IsDark = (x: number, y: number) => boolean;

function bodyPath(shape: BodyShape, count: number, dark: IsDark) {
    const contours: Contour[] = [];
    for (let y = 0; y < count; y++) {
        for (let x = 0; x < count; x++) {
            if (!dark(x, y)) continue;
            if (shape in LOOSE) {
                contours.push(LOOSE[shape as keyof typeof LOOSE](x, y));
            } else if (shape === "rows" || shape === "columns") {
                const [dx, dy] = shape === "rows" ? [1, 0] : [0, 1];
                if (dark(x - dx, y - dy)) continue; // drawn with the bar it belongs to
                let length = 1;
                while (dark(x + dx * length, y + dy * length)) length++;
                contours.push(box(x + dy * 0.06, y + dx * 0.06, dx ? length : 0.88, dy ? length : 0.88, all(0.44)));
            } else {
                const [top, right, bottom, left] = [dark(x, y - 1), dark(x + 1, y), dark(x, y + 1), dark(x - 1, y)];
                const { sizes, kind } = JOINED[shape as keyof typeof JOINED];
                const free = [!top && !left, !top && !right, !bottom && !right, !bottom && !left];
                contours.push(box(x, y, 1, 1, sizes.map((s, i) => (free[i] ? s : 0)) as Sizes, kind));
            }
        }
    }
    return toPath(contours);
}

const SAMPLE = ["0100110", "1101011", "1110010", "0010110", "1011100", "1100101", "0111011"];

/** Small pictures for the shape pickers, in a 7 × 7 box. */
export const bodySample = (shape: BodyShape) => bodyPath(shape, 7, (x, y) => SAMPLE[y]?.[x] === "1");
export const frameSample = (shape: FrameShape) => toPath(frameContours(shape));
export const ballSample = (shape: BallShape) => toPath(BALLS[shape](), (x, y) => [(x - 2) * 2 + 0.5, (y - 2) * 2 + 0.5]);

type Layout = { svg: string; /** Whole picture in modules, border included. */ side: number; logoBox: { x: number; y: number; width: number; height: number } | null };

/** Throws when the text is too long for a QR code. */
export function layoutQr(text: string, design: QrDesign, logo: QrLogo | null, embedLogo = true): Layout {
    const { modules } = QRCode.create(text, { errorCorrectionLevel: logo ? "H" : "M" });
    const count = modules.size;
    const side = count + QUIET * 2;

    // The hole is a whole number of modules and centred, so no module is cut in half.
    let hole = 0;
    if (logo) {
        hole = Math.round(count * LOGO_SHARE);
        if (hole % 2 !== count % 2) hole += 1;
    }
    const holeStart = (count - hole) / 2;
    const inHole = (x: number, y: number) => x >= holeStart && x < holeStart + hole && y >= holeStart && y < holeStart + hole;
    const inEye = (x: number, y: number) => (x < 7 && y < 7) || (x >= count - 7 && y < 7) || (x < 7 && y >= count - 7);
    const dark = (x: number, y: number) =>
        x >= 0 && y >= 0 && x < count && y < count && !inEye(x, y) && !inHole(x, y) && !!modules.get(y, x);

    let path = bodyPath(design.body, count, dark);
    const eye = [...frameContours(design.frame), ...BALLS[design.ball]()];
    path += toPath(eye);
    path += toPath(eye, (x, y) => [count - x, y]);
    path += toPath(eye, (x, y) => [x, count - y]);

    let logoBox: Layout["logoBox"] = null;
    if (logo) {
        const box = hole - 1;
        const width = logo.ratio >= 1 ? box : box * logo.ratio;
        const height = logo.ratio >= 1 ? box / logo.ratio : box;
        logoBox = { x: side / 2 - width / 2, y: side / 2 - height / 2, width, height };
    }

    const fill = design.color2 ? "url(#qr-fill)" : design.color;
    const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}" width="1024" height="1024">` +
        (design.color2
            ? `<defs><linearGradient id="qr-fill" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${count}" y2="${count}">` +
              `<stop offset="0" stop-color="${design.color}"/><stop offset="1" stop-color="${design.color2}"/></linearGradient></defs>`
            : "") +
        `<rect width="${side}" height="${side}" fill="${design.background}"/>` +
        `<path transform="translate(${QUIET} ${QUIET})" fill="${fill}" d="${path}"/>` +
        (logo && logoBox && embedLogo
            ? `<image href="${logo.src}" x="${n(logoBox.x)}" y="${n(logoBox.y)}" width="${n(logoBox.width)}" height="${n(logoBox.height)}"/>`
            : "") +
        "</svg>";
    return { svg, side, logoBox };
}

export const svgDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

function luminance(hex: string) {
    const [r, g, b] = [1, 3, 5].map((at) => {
        const c = parseInt(hex.slice(at, at + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** False when phones may fail to read the colors: too little contrast, or light modules on a dark background. */
export function isReadable({ color, color2, background }: QrDesign) {
    const back = luminance(background);
    return [color, color2].filter(Boolean).every((c) => (back + 0.05) / (luminance(c) + 0.05) >= 2.8);
}

const loadImage = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("The image could not be read"));
        image.src = src;
    });

/** Shrinks an image to a PNG small enough to sit inside the SVG. */
export async function readLogo(file: Blob): Promise<QrLogo> {
    const url = URL.createObjectURL(file);
    try {
        const image = await loadImage(url);
        const { naturalWidth: w, naturalHeight: h } = image;
        if (!w || !h) throw new Error("The image has no size");
        const scale = Math.min(1, 600 / Math.max(w, h));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(w * scale));
        canvas.height = Math.max(1, Math.round(h * scale));
        canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
        return { src: canvas.toDataURL("image/png"), ratio: w / h };
    } finally {
        URL.revokeObjectURL(url);
    }
}

async function drawQr(text: string, design: QrDesign, logo: QrLogo | null, size: number) {
    // The logo is drawn separately: Safari can skip pictures nested inside an SVG image.
    const { svg, side, logoBox } = layoutQr(text, design, logo, false);
    const code = await loadImage(svgDataUrl(svg.replace('width="1024" height="1024"', `width="${size}" height="${size}"`)));
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(code, 0, 0, size, size);
    if (logo && logoBox) {
        const unit = size / side;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(await loadImage(logo.src), logoBox.x * unit, logoBox.y * unit, logoBox.width * unit, logoBox.height * unit);
    }
    return canvas;
}

const toBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
    new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not create the file"))), type, quality));

/** A one-page PDF, 10 × 10 cm, holding a JPEG. */
export function jpegToPdf(jpeg: Uint8Array<ArrayBuffer>, pixels: number): Blob {
    const page = 283.465; // 10 cm in points
    const content = `q ${page} 0 0 ${page} 0 0 cm /Im0 Do Q`;
    const encoder = new TextEncoder();
    const parts: Uint8Array<ArrayBuffer>[] = [];
    const offsets: number[] = [];
    let length = 0;
    const add = (part: string | Uint8Array<ArrayBuffer>) => {
        const bytes = typeof part === "string" ? encoder.encode(part) : part;
        parts.push(bytes);
        length += bytes.length;
    };
    const object = (...body: (string | Uint8Array<ArrayBuffer>)[]) => {
        offsets.push(length);
        add(`${offsets.length} 0 obj\n`);
        body.forEach(add);
        add("\nendobj\n");
    };
    add("%PDF-1.4\n");
    object("<< /Type /Catalog /Pages 2 0 R >>");
    object("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page} ${page}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
    object(
        `<< /Type /XObject /Subtype /Image /Width ${pixels} /Height ${pixels} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
        jpeg,
        "\nendstream",
    );
    object(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    const xref = length;
    add(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n${offsets.map((at) => `${String(at).padStart(10, "0")} 00000 n \n`).join("")}`);
    add(`trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parts, { type: "application/pdf" });
}

export type QrFormat = "png" | "svg" | "pdf";

export async function qrFile(format: QrFormat, text: string, design: QrDesign, logo: QrLogo | null, size: number): Promise<Blob> {
    if (format === "svg") return new Blob([layoutQr(text, design, logo).svg], { type: "image/svg+xml" });
    if (format === "png") return toBlob(await drawQr(text, design, logo, size), "image/png");
    const pixels = 2048; // about 520 dpi on the 10 cm page
    const jpeg = await toBlob(await drawQr(text, design, logo, pixels), "image/jpeg", 0.95);
    return jpegToPdf(new Uint8Array(await jpeg.arrayBuffer()), pixels);
}
