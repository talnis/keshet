import { rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";

export type FontPair = {
  hebrew: PDFFont;
  latin: PDFFont;
};

const HEBREW_RE = /[\u0590-\u05FF]/;
/** Spaces/punct between Hebrew words must stay in the Hebrew run or word order flips. */
const HEBREW_NEUTRAL_RE = /[\s.,\-/\\"׳״'’:;()]/;
export const INK = rgb(0.08, 0.1, 0.12);

function isHebrewChar(ch: string): boolean {
  return HEBREW_RE.test(ch);
}

function isHebrewNeutral(ch: string): boolean {
  return HEBREW_NEUTRAL_RE.test(ch);
}

/** Split into runs of Hebrew vs Latin/other for dual-font drawing. */
export function splitRuns(text: string): { text: string; hebrew: boolean }[] {
  const chars = [...text];
  const runs: { text: string; hebrew: boolean }[] = [];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    let hebrew = isHebrewChar(ch);
    if (!hebrew && isHebrewNeutral(ch)) {
      const prev = runs[runs.length - 1];
      const nextHeb = chars.slice(i + 1).some(isHebrewChar);
      // Keep neutrals inside a Hebrew phrase so "תל אביב" / 'ד"ר כהן' stay one RTL run.
      if (prev?.hebrew || nextHeb) hebrew = true;
    }
    const last = runs[runs.length - 1];
    if (last && last.hebrew === hebrew) last.text += ch;
    else runs.push({ text: ch, hebrew });
  }
  return runs;
}

function fontFor(fonts: FontPair, hebrew: boolean): PDFFont {
  return hebrew ? fonts.hebrew : fonts.latin;
}

/**
 * Measure logical text. Noto Sans Hebrew + fontkit lays out Hebrew RTL
 * inside the advance width, so widthOfTextAtSize on logical Hebrew is correct.
 */
export function measure(fonts: FontPair, text: string, size: number): number {
  return splitRuns(text).reduce(
    (w, run) => w + fontFor(fonts, run.hebrew).widthOfTextAtSize(run.text, size),
    0,
  );
}

/**
 * Draw mixed Hebrew/Latin at a left origin `x`.
 * Hebrew runs are passed in logical order — fontkit flips them visually RTL.
 */
export function drawMixedAt(
  page: PDFPage,
  fonts: FontPair,
  text: string,
  x: number,
  y: number,
  size: number,
  color: RGB = INK,
): number {
  let cursor = x;
  for (const run of splitRuns(text)) {
    const font = fontFor(fonts, run.hebrew);
    page.drawText(run.text, { x: cursor, y, size, font, color });
    cursor += font.widthOfTextAtSize(run.text, size);
  }
  return cursor - x;
}

/** Right-align a logical string so its box ends at `xRight`. */
export function drawMixedRtl(
  page: PDFPage,
  fonts: FontPair,
  text: string,
  xRight: number,
  y: number,
  size: number,
  color: RGB = INK,
): number {
  const width = measure(fonts, text, size);
  drawMixedAt(page, fonts, text, xRight - width, y, size, color);
  return width;
}

export function drawMixedCentered(
  page: PDFPage,
  fonts: FontPair,
  text: string,
  y: number,
  size: number,
  pageWidth: number,
  color: RGB = INK,
) {
  const width = measure(fonts, text, size);
  drawMixedAt(page, fonts, text, (pageWidth - width) / 2, y, size, color);
}

export function wrapMixed(
  fonts: FontPair,
  text: string,
  size: number,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (measure(fonts, trial, size) <= maxWidth) current = trial;
    else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}
