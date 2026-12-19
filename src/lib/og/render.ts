/**
 * Draws a 1200×630 share image in the site's light "Systems blueprint"
 * style: a faint grid, the site mark, a mono kicker, the title in Geist,
 * the page's architecture diagram on a panel (or a subtitle when there is
 * none), and the author line.
 *
 * The SVG is composed here and rasterised with resvg, using the Geist TTFs
 * in ./fonts (SIL OFL, see ./fonts/OFL.txt) and no system fonts, so the
 * output is the same on every machine.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { site } from "@/config/site";

import { OG_HEIGHT, OG_WIDTH } from "./size";

/** Light theme tokens (src/styles/tokens.css), as literal colours. */
const color = {
  bg: "#ffffff",
  ink: "#0d0f12",
  muted: "#5a6069",
  panel: "#eceef1",
  line: "#dde0e4",
  grid: "#f1f2f4",
  accent: "#e5500a",
} as const;

const fontDir = join(process.cwd(), "src", "lib", "og", "fonts");
const fontFiles = [
  "Geist-Regular.ttf",
  "Geist-SemiBold.ttf",
  "GeistMono-Regular.ttf",
].map((file) => join(fontDir, file));

// Make sure the fonts are there before resvg silently falls back.
for (const file of fontFiles) readFileSync(file);

const PAD = 64;
const INNER = OG_WIDTH - 2 * PAD;

export interface OgCard {
  kicker: string;
  title: string;
  subtitle?: string | undefined;
  /** A diagram as rendered by its component: an <svg> with a viewBox. */
  diagramSvg?: string | undefined;
  /** Draw the portrait in a circle on the right (cards without a diagram). */
  portrait?: boolean | undefined;
}

const PORTRAIT_RADIUS = 150;
let portraitData: Promise<string> | undefined;

/** The portrait master as a small JPEG data URI, made once per build. */
function portraitDataUri(): Promise<string> {
  portraitData ??= sharp(join(process.cwd(), "src", "assets", "portrait.jpg"))
    .resize(PORTRAIT_RADIUS * 4)
    .jpeg({ quality: 82 })
    .toBuffer()
    .then((buf) => `data:image/jpeg;base64,${buf.toString("base64")}`);
  return portraitData;
}

export async function renderOgPng(card: OgCard): Promise<Buffer> {
  const portrait =
    card.portrait && !card.diagramSvg ? await portraitDataUri() : undefined;
  const svg = composeSvg(card, portrait);
  const png = new Resvg(svg, {
    fitTo: { mode: "width", value: OG_WIDTH },
    font: {
      fontFiles,
      loadSystemFonts: false,
      defaultFontFamily: "Geist",
    },
  }).render();
  return png.asPng();
}

export function composeSvg(
  { kicker, title, subtitle, diagramSvg }: OgCard,
  portraitUri?: string,
): string {
  const diagram = diagramSvg ? parseDiagram(diagramSvg) : undefined;
  const textWidth = portraitUri ? INNER - 2 * PORTRAIT_RADIUS - 48 : INNER;

  // Long titles over a diagram drop to a smaller size before they wrap to
  // a third line, so the panel keeps most of its height.
  let titleSize = diagram ? 52 : portraitUri ? 64 : 72;
  if (diagram && wrap(title, textWidth, titleSize, 9).length > 2) {
    titleSize = 44;
  }
  const titleLeading = Math.round(titleSize * 1.12);
  const lines = wrap(title, textWidth, titleSize, 3);
  const subLines = !diagram && subtitle ? wrap(subtitle, textWidth, 32, 3) : [];

  // With a diagram the title sits at the top and the panel fills the rest.
  // Without one, the title block is set low, above the footer rule.
  const blockHeight =
    (lines.length - 1) * titleLeading +
    (subLines.length ? 28 + subLines.length * 44 : 0);
  const titleTop = diagram ? 150 : Math.max(190, 500 - blockHeight);
  const titleBottom = titleTop + (lines.length - 1) * titleLeading;

  const titleSvg = lines
    .map(
      (line, i) =>
        `<text x="${PAD}" y="${titleTop + i * titleLeading}" class="title" style="font-size:${titleSize}px">${esc(line)}</text>`,
    )
    .join("");

  let body: string;
  if (diagram) {
    const top = titleBottom + 40;
    const bottom = OG_HEIGHT - 96;
    const inset = 20;
    body = `
      <rect x="${PAD}" y="${top}" width="${INNER}" height="${bottom - top}" rx="10" fill="${color.panel}" stroke="${color.line}"/>
      <svg x="${PAD + inset}" y="${top + inset}" width="${INNER - 2 * inset}" height="${bottom - top - 2 * inset}" viewBox="${diagram.viewBox}" preserveAspectRatio="xMidYMid meet">${diagram.inner}</svg>`;
  } else {
    body = subLines
      .map(
        (line, i) =>
          `<text x="${PAD}" y="${titleBottom + 60 + i * 44}" class="sub">${esc(line)}</text>`,
      )
      .join("");
  }
  if (portraitUri) {
    const r = PORTRAIT_RADIUS;
    const cx = OG_WIDTH - PAD - r;
    const cy = 318;
    body += `
      <clipPath id="portrait"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>
      <image href="${portraitUri}" x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" clip-path="url(#portrait)" preserveAspectRatio="xMidYMid slice"/>
      <circle cx="${cx}" cy="${cy}" r="${r + 10}" fill="none" stroke="${color.line}"/>
      <path d="M${cx - r - 10} ${cy}h-18M${cx + r + 10} ${cy}h18M${cx} ${cy - r - 10}v-18M${cx} ${cy + r + 10}v18" stroke="${color.accent}" stroke-width="2"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}">
  <defs>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="${color.grid}" stroke-width="1"/>
    </pattern>
    <style>
      .mono { font-family: "Geist Mono"; font-size: 22px; fill: ${color.muted}; }
      .title { font-family: "Geist"; font-weight: 600; fill: ${color.ink}; letter-spacing: -0.02em; }
      .sub { font-family: "Geist"; font-size: 32px; fill: ${color.muted}; }
      .name { font-family: "Geist"; font-weight: 600; font-size: 24px; fill: ${color.ink}; }
      .dg-box rect { fill: ${color.bg}; stroke: ${color.ink}; stroke-width: 1.2; }
      .dg-box--accent rect { stroke: ${color.accent}; stroke-width: 2.2; }
      .dg-arrow path { fill: none; stroke: ${color.muted}; stroke-width: 1.3; }
      .dg-arrow polygon { fill: ${color.muted}; }
      .dg-arrow--accent path { stroke: ${color.accent}; stroke-width: 1.8; }
      .dg-arrow--accent polygon { fill: ${color.accent}; }
      .dg-label { font-family: "Geist Mono"; font-size: 13px; fill: ${color.ink}; }
      .dg-sub { font-family: "Geist"; font-size: 12px; fill: ${color.muted}; }
    </style>
  </defs>
  <rect width="100%" height="100%" fill="${color.bg}"/>
  <rect width="100%" height="100%" fill="url(#grid)"/>
  <rect x="${PAD}" y="${PAD - 6}" width="14" height="14" fill="${color.accent}"/>
  <text x="${PAD + 26}" y="${PAD + 7}" class="mono">${esc(site.shortName)}</text>
  <text x="${OG_WIDTH - PAD}" y="${PAD + 7}" class="mono" text-anchor="end">${esc(kicker)}</text>
  ${titleSvg}
  ${body}
  <line x1="${PAD}" y1="${OG_HEIGHT - 64}" x2="${OG_WIDTH - PAD}" y2="${OG_HEIGHT - 64}" stroke="${color.line}"/>
  <text x="${PAD}" y="${OG_HEIGHT - 28}" class="name">${esc(site.name)}</text>
  <text x="${OG_WIDTH - PAD}" y="${OG_HEIGHT - 28}" class="mono" text-anchor="end">${esc(site.headline)}</text>
</svg>`;
}

/** The viewBox and inner markup of the first <svg> in rendered HTML. */
function parseDiagram(html: string): { viewBox: string; inner: string } {
  const match = /<svg\b[^>]*\bviewBox="([^"]+)"[^>]*>([\s\S]*?)<\/svg>/.exec(
    html,
  );
  if (!match?.[1] || match[2] === undefined) {
    throw new Error(
      "Share image: the diagram rendered no <svg> with a viewBox.",
    );
  }
  return { viewBox: match[1], inner: match[2] };
}

/**
 * Greedy word wrap by estimated width (Geist averages under 0.5em a
 * character at these weights, measured on the rendered cards). Text past the last line is cut with an
 * ellipsis.
 */
function wrap(
  text: string,
  width: number,
  size: number,
  maxLines: number,
): string[] {
  const perLine = Math.floor(width / (size * 0.5));
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > perLine && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = `${kept[maxLines - 1]?.replace(/[\s,.;:]+$/, "")}…`;
  return kept;
}

function esc(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
