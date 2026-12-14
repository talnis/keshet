import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFPage } from "pdf-lib";
import { EXCLUSION_PREFIX } from "./documentText";
import { FIELD_COORDS } from "./fieldCoords";
import {
  downloadFilename,
  type FormFieldId,
  type FormValues,
} from "./formFields";
import { drawMixedRtl, measure, type FontPair } from "./pdfText";

const MUTED = rgb(0.25, 0.28, 0.3);
const RULE = rgb(0.15, 0.15, 0.15);
const WHITE = rgb(1, 1, 1);

type Fonts = { regular: FontPair; bold: FontPair };

function normalizeValue(id: FormFieldId, raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  if (
    (id === "waiver_date" || id === "poa_date") &&
    /^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    const [y, m, d] = value.split("-");
    return `${d}/${m}/${y}`;
  }
  return value;
}

function drawValue(
  page: PDFPage,
  fonts: Fonts,
  id: FormFieldId,
  raw: string,
) {
  const value = normalizeValue(id, raw);
  if (!value) return;
  const coord = FIELD_COORDS[id];
  let size = coord.size ?? 9;
  while (size > 6.5 && measure(fonts.bold, value, size) > coord.maxWidth - 2) {
    size -= 0.4;
  }
  drawMixedRtl(
    page,
    fonts.bold,
    value,
    coord.x + coord.maxWidth - 1,
    coord.y,
    size,
  );
}

/** Line + centered label underneath (matches original form style). */
function drawBlank(
  page: PDFPage,
  fonts: Fonts,
  label: string,
  x: number,
  width: number,
  yLine: number,
) {
  page.drawLine({
    start: { x, y: yLine },
    end: { x: x + width, y: yLine },
    thickness: 0.85,
    color: RULE,
  });
  const lw = measure(fonts.regular, label, 7.5);
  drawMixedRtl(
    page,
    fonts.regular,
    label,
    x + (width + lw) / 2,
    yLine - 11,
    7.5,
    MUTED,
  );
}

function drawRow(
  page: PDFPage,
  fonts: Fonts,
  items: { label: string; x: number; width: number }[],
  yLine: number,
) {
  for (const item of items) {
    drawBlank(page, fonts, item.label, item.x, item.width, yLine);
  }
}

/**
 * Keep the scanned template. Only rewrite the cramped Part A field band
 * and the exclusion underline so there is room to place filled text.
 */
function patchSpaciousAreas(page: PDFPage, fonts: Fonts) {
  const pageWidth = page.getWidth();

  // --- Part A identity + address: white out cramped lines, redraw with gap ---
  page.drawRectangle({
    x: 95,
    y: 608,
    width: pageWidth - 190,
    height: 100,
    color: WHITE,
    borderWidth: 0,
  });

  // Extra air under the intro paragraph before the first field row
  drawRow(
    page,
    fonts,
    [
      { label: "שם משפחה", x: 400, width: 100 },
      { label: "שם פרטי", x: 310, width: 85 },
      { label: "תעודת זהות", x: 215, width: 90 },
      { label: "שם האב", x: 120, width: 90 },
    ],
    665,
  );

  drawRow(
    page,
    fonts,
    [
      { label: "רחוב", x: 400, width: 100 },
      { label: "מספר", x: 335, width: 58 },
      { label: "עיר", x: 268, width: 60 },
      { label: "מיקוד", x: 198, width: 62 },
      { label: "טלפון", x: 120, width: 70 },
    ],
    633,
  );

  // --- Exclusion line: more space after "הבאים" ---
  page.drawRectangle({
    x: 100,
    y: 375,
    width: pageWidth - 200,
    height: 28,
    color: WHITE,
    borderWidth: 0,
  });
  drawMixedRtl(
    page,
    fonts.regular,
    EXCLUSION_PREFIX,
    pageWidth - 110,
    392,
    8,
  );
  // Blank line below the sentence (room to write / fill)
  page.drawLine({
    start: { x: 120, y: 380 },
    end: { x: pageWidth - 120, y: 380 },
    thickness: 0.85,
    color: RULE,
  });
}

async function loadFonts(pdf: PDFDocument): Promise<Fonts> {
  const [hebReg, hebBold, latReg, latBold] = await Promise.all([
    fetch("/fonts/NotoSansHebrew-Regular.ttf").then((r) => {
      if (!r.ok) throw new Error("גופן עברית חסר");
      return r.arrayBuffer();
    }),
    fetch("/fonts/NotoSansHebrew-Bold.ttf").then((r) => {
      if (!r.ok) throw new Error("גופן עברית Bold חסר");
      return r.arrayBuffer();
    }),
    fetch("/fonts/NotoSans-Regular.ttf").then((r) => {
      if (!r.ok) throw new Error("גופן לטיני חסר");
      return r.arrayBuffer();
    }),
    fetch("/fonts/NotoSans-Bold.ttf").then((r) => {
      if (!r.ok) throw new Error("גופן לטיני Bold חסר");
      return r.arrayBuffer();
    }),
  ]);

  return {
    regular: {
      hebrew: await pdf.embedFont(hebReg, { subset: true }),
      latin: await pdf.embedFont(latReg, { subset: true }),
    },
    bold: {
      hebrew: await pdf.embedFont(hebBold, { subset: true }),
      latin: await pdf.embedFont(latBold, { subset: true }),
    },
  };
}

export async function fillWaiverPdf(values: FormValues): Promise<{
  bytes: Uint8Array;
  filename: string;
}> {
  const templateBytes = await fetch("/templates/medical-waiver.pdf").then(
    (r) => {
      if (!r.ok) throw new Error("לא ניתן לטעון את תבנית ה‑PDF");
      return r.arrayBuffer();
    },
  );

  const pdf = await PDFDocument.load(templateBytes);
  pdf.registerFontkit(fontkit);
  const fonts = await loadFonts(pdf);
  const page = pdf.getPages()[0];

  // Preserve original layout; only open spacing where fill lines were too tight
  patchSpaciousAreas(page, fonts);

  // Place filled values (signatures intentionally omitted).
  // guardianship_case_and_date stays web-only — original Part A has no dedicated blank.
  (Object.keys(FIELD_COORDS) as FormFieldId[]).forEach((id) => {
    if (id === "guardianship_case_and_date") return;
    if (id === "excluded_institutions") {
      const value = normalizeValue(id, values[id] ?? "");
      if (!value) return;
      let size = 8;
      while (size > 6 && measure(fonts.bold, value, size) > 340) size -= 0.4;
      drawMixedRtl(page, fonts.bold, value, page.getWidth() - 125, 382, size);
      return;
    }
    drawValue(page, fonts, id, values[id] ?? "");
  });

  const bytes = await pdf.save();
  return { bytes, filename: downloadFilename(values) };
}

export function triggerDownload(bytes: Uint8Array, filename: string) {
  const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
