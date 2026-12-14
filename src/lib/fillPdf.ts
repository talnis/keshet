import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFPage } from "pdf-lib";
import { FIELD_COORDS } from "./fieldCoords";
import {
  downloadFilename,
  type FormFieldId,
  type FormValues,
} from "./formFields";
import { drawMixedRtl, measure, type FontPair } from "./pdfText";
import {
  POA_SIGNATURE_BOX,
  WAIVER_SIGNATURE_BOX,
  cropSignatureToInk,
  todayIsoLocal,
  type SignatureImages,
  type SignaturePlacement,
} from "./signatures";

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
 * Keep the scanned exclusion sentence as-is. Only erase the short leftover
 * blank on that same row; the full underline beneath it stays for fill-in.
 */
function patchExclusionBlank(page: PDFPage) {
  page.drawRectangle({
    x: 120,
    y: 386,
    width: 95,
    height: 8,
    color: WHITE,
    borderWidth: 0,
  });
}

/** Works on Vercel (/) and GitHub Pages (/keshet). */
function assetUrl(path: string): string {
  const base = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
  const clean = path.replace(/^\//, "");
  return `${base}/${clean}`;
}

async function loadFonts(pdf: PDFDocument): Promise<Fonts> {
  const [hebReg, hebBold, latReg, latBold] = await Promise.all([
    fetch(assetUrl("fonts/NotoSansHebrew-Regular.ttf")).then((r) => {
      if (!r.ok) throw new Error("גופן עברית חסר");
      return r.arrayBuffer();
    }),
    fetch(assetUrl("fonts/NotoSansHebrew-Bold.ttf")).then((r) => {
      if (!r.ok) throw new Error("גופן עברית Bold חסר");
      return r.arrayBuffer();
    }),
    fetch(assetUrl("fonts/NotoSans-Regular.ttf")).then((r) => {
      if (!r.ok) throw new Error("גופן לטיני חסר");
      return r.arrayBuffer();
    }),
    fetch(assetUrl("fonts/NotoSans-Bold.ttf")).then((r) => {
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

async function drawSignature(
  pdf: PDFDocument,
  page: PDFPage,
  dataUrl: string | null,
  box: SignaturePlacement,
) {
  if (!dataUrl) return;
  const cropped = await cropSignatureToInk(dataUrl);
  if (!cropped) return;

  const image = await pdf.embedPng(cropped.bytes);
  const aspect = cropped.width / Math.max(cropped.height, 1);
  let drawW = box.maxWidth;
  let drawH = drawW / aspect;
  if (drawH > box.maxHeight) {
    drawH = box.maxHeight;
    drawW = drawH * aspect;
  }
  // Right-align within the blank (RTL form); sit on the underline.
  const x = box.x + box.maxWidth - drawW;
  const y = box.lineY + 1;
  page.drawImage(image, { x, y, width: drawW, height: drawH });
}

function withTodayDates(values: FormValues): FormValues {
  const today = todayIsoLocal();
  return {
    ...values,
    waiver_date: today,
    poa_date: today,
  };
}

export async function fillWaiverPdf(
  values: FormValues,
  signatures: SignatureImages = { waiver: null, poa: null },
): Promise<{
  bytes: Uint8Array;
  filename: string;
}> {
  const filled = withTodayDates(values);
  const templateBytes = await fetch(assetUrl("templates/medical-waiver.pdf")).then(
    (r) => {
      if (!r.ok) throw new Error("לא ניתן לטעון את תבנית ה‑PDF");
      return r.arrayBuffer();
    },
  );

  const pdf = await PDFDocument.load(templateBytes);
  pdf.registerFontkit(fontkit);
  const fonts = await loadFonts(pdf);
  const page = pdf.getPages()[0];

  patchExclusionBlank(page);

  (Object.keys(FIELD_COORDS) as FormFieldId[]).forEach((id) => {
    if (id === "excluded_institutions") {
      const value = normalizeValue(id, filled[id] ?? "");
      if (!value) return;
      let size = 8;
      while (size > 6 && measure(fonts.bold, value, size) > 340) size -= 0.4;
      drawMixedRtl(page, fonts.bold, value, page.getWidth() - 125, 382, size);
      return;
    }
    drawValue(page, fonts, id, filled[id] ?? "");
  });

  await drawSignature(pdf, page, signatures.waiver, WAIVER_SIGNATURE_BOX);
  await drawSignature(pdf, page, signatures.poa, POA_SIGNATURE_BOX);

  const bytes = await pdf.save();
  return { bytes, filename: downloadFilename(filled) };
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
