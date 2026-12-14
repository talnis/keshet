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

/**
 * Keep the scanned template. Only open a little room on the exclusion
 * underline — Part A blanks stay on the original scan so intro text is not erased.
 */
function patchSpaciousAreas(page: PDFPage, fonts: Fonts) {
  const pageWidth = page.getWidth();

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
