import fontkit from "@pdf-lib/fontkit";
import bidiFactory from "bidi-js";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { FIELD_COORDS } from "./fieldCoords";
import {
  downloadFilename,
  type FormFieldId,
  type FormValues,
} from "./formFields";

const bidi = bidiFactory();

function shapeForPdf(text: string): string {
  const levels = bidi.getEmbeddingLevels(text, "rtl");
  return bidi.getReorderedString(text, levels);
}

/** HTML date inputs are YYYY-MM-DD; print as DD/MM/YYYY on the form. */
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

function fitText(font: PDFFont, text: string, size: number, maxWidth: number) {
  let s = size;
  while (s > 6 && font.widthOfTextAtSize(text, s) > maxWidth) {
    s -= 0.5;
  }
  let out = text;
  if (font.widthOfTextAtSize(out, s) > maxWidth) {
    while (out.length > 1 && font.widthOfTextAtSize(`${out}…`, s) > maxWidth) {
      out = out.slice(0, -1);
    }
    out = `${out}…`;
  }
  return { text: out, size: s };
}

function drawField(
  page: PDFPage,
  font: PDFFont,
  id: FormFieldId,
  raw: string,
) {
  const value = normalizeValue(id, raw);
  if (!value) return;

  const coord = FIELD_COORDS[id];
  const shaped = shapeForPdf(value);
  const { text, size } = fitText(font, shaped, coord.size ?? 9, coord.maxWidth);
  const width = font.widthOfTextAtSize(text, size);
  // Right-align into the blank (Hebrew form).
  const x = coord.x + coord.maxWidth - width;

  page.drawText(text, {
    x,
    y: coord.y,
    size,
    font,
    color: rgb(0.05, 0.08, 0.12),
  });
}

export async function fillWaiverPdf(values: FormValues): Promise<{
  bytes: Uint8Array;
  filename: string;
}> {
  const [templateBytes, fontBytes] = await Promise.all([
    fetch("/templates/medical-waiver.pdf").then((r) => {
      if (!r.ok) throw new Error("לא ניתן לטעון את תבנית ה‑PDF");
      return r.arrayBuffer();
    }),
    fetch("/fonts/NotoSansHebrew-Regular.ttf").then((r) => {
      if (!r.ok) throw new Error("לא ניתן לטעון את הגופן");
      return r.arrayBuffer();
    }),
  ]);

  const pdf = await PDFDocument.load(templateBytes);
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(fontBytes, { subset: true });
  const page = pdf.getPages()[0];

  (Object.keys(FIELD_COORDS) as FormFieldId[]).forEach((id) => {
    drawField(page, font, id, values[id] ?? "");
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
