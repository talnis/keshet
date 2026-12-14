import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFPage } from "pdf-lib";
import {
  DOC_TITLE,
  EXCLUSION_PREFIX,
  INTRO,
  LEGAL_PARAS,
  POA_PREFIX,
  POA_SUFFIX,
  SIGNATURE_NOTE,
} from "./documentText";
import {
  downloadFilename,
  type FormFieldId,
  type FormValues,
} from "./formFields";
import {
  INK,
  drawMixedCentered,
  drawMixedRtl,
  measure,
  wrapMixed,
  type FontPair,
} from "./pdfText";

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN_X = 42;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const MUTED = rgb(0.28, 0.32, 0.34);
const RULE = rgb(0.35, 0.38, 0.4);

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

function v(values: FormValues, id: FormFieldId): string {
  return normalizeValue(id, values[id] ?? "");
}

function drawParagraph(
  page: PDFPage,
  fonts: FontPair,
  text: string,
  yStart: number,
  size: number,
  lineGap: number,
): number {
  const lines = wrapMixed(fonts, text, size, CONTENT_W);
  let y = yStart;
  for (const line of lines) {
    drawMixedRtl(page, fonts, line, PAGE_W - MARGIN_X, y, size);
    y -= size + lineGap;
  }
  return y;
}

function drawLabeledBlank(
  page: PDFPage,
  fonts: Fonts,
  label: string,
  value: string,
  xLeft: number,
  width: number,
  yLine: number,
  valueSize = 9,
) {
  const yLabel = yLine - 11;
  page.drawLine({
    start: { x: xLeft, y: yLine },
    end: { x: xLeft + width, y: yLine },
    thickness: 0.7,
    color: RULE,
  });
  if (value) {
    let size = valueSize;
    while (size > 6.5 && measure(fonts.bold, value, size) > width - 4) {
      size -= 0.4;
    }
    drawMixedRtl(page, fonts.bold, value, xLeft + width - 2, yLine + 2.5, size);
  }
  const lw = measure(fonts.regular, label, 7);
  drawMixedRtl(
    page,
    fonts.regular,
    label,
    xLeft + (width + lw) / 2,
    yLabel,
    7,
    MUTED,
  );
}

function drawRow(
  page: PDFPage,
  fonts: Fonts,
  items: { label: string; value: string; flex?: number }[],
  yLine: number,
) {
  const gap = 10;
  const totalFlex = items.reduce((s, i) => s + (i.flex ?? 1), 0);
  const usable = CONTENT_W - gap * (items.length - 1);
  let xRight = PAGE_W - MARGIN_X;
  for (const item of items) {
    const w = (usable * (item.flex ?? 1)) / totalFlex;
    const xLeft = xRight - w;
    drawLabeledBlank(page, fonts, item.label, item.value, xLeft, w, yLine);
    xRight = xLeft - gap;
  }
}

async function loadFonts(pdf: PDFDocument): Promise<Fonts> {
  const [hebReg, hebBold, latReg, latBold] = await Promise.all([
    fetch("/fonts/NotoSansHebrew-Regular.ttf").then((r) => r.arrayBuffer()),
    fetch("/fonts/NotoSansHebrew-Bold.ttf").then((r) => r.arrayBuffer()),
    fetch("/fonts/NotoSans-Regular.ttf").then((r) => r.arrayBuffer()),
    fetch("/fonts/NotoSans-Bold.ttf").then((r) => r.arrayBuffer()),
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
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const fonts = await loadFonts(pdf);
  const page = pdf.addPage([PAGE_W, PAGE_H]);

  let y = PAGE_H - 36;

  drawMixedCentered(page, fonts.bold, DOC_TITLE, y, 15, PAGE_W);
  y -= 8;
  page.drawLine({
    start: { x: PAGE_W / 2 - 130, y },
    end: { x: PAGE_W / 2 + 130, y },
    thickness: 1,
    color: INK,
  });
  y -= 22;

  drawMixedRtl(page, fonts.bold, "חלק א'", PAGE_W - MARGIN_X, y, 11);
  y -= 14;

  y = drawParagraph(page, fonts.regular, INTRO, y, 8, 2.2);
  y -= 6;

  const guardianship = v(values, "guardianship_case_and_date");
  if (guardianship) {
    drawRow(
      page,
      fonts,
      [
        {
          label: "מס' התיק בו מונה ותאריך המינוי",
          value: guardianship,
          flex: 1,
        },
      ],
      y,
    );
    y -= 22;
  }

  drawRow(
    page,
    fonts,
    [
      { label: "שם משפחה", value: v(values, "last_name"), flex: 1.1 },
      { label: "שם פרטי", value: v(values, "first_name"), flex: 1.1 },
      { label: "תעודת זהות", value: v(values, "id_number"), flex: 1.1 },
      { label: "שם האב", value: v(values, "father_name"), flex: 1 },
    ],
    y,
  );
  y -= 24;

  drawRow(
    page,
    fonts,
    [
      { label: "רחוב", value: v(values, "street"), flex: 1.4 },
      { label: "מספר", value: v(values, "house_number"), flex: 0.7 },
      { label: "עיר", value: v(values, "city"), flex: 1 },
      { label: "מיקוד", value: v(values, "zip_code"), flex: 0.8 },
      { label: "טלפון", value: v(values, "phone"), flex: 1 },
    ],
    y,
  );
  y -= 20;

  for (const para of LEGAL_PARAS) {
    y = drawParagraph(page, fonts.regular, para, y, 7.6, 1.9);
    y -= 5;
  }

  y -= 2;
  const excl = v(values, "excluded_institutions");
  const exclLine = excl ? `${EXCLUSION_PREFIX} ${excl}` : EXCLUSION_PREFIX;
  y = drawParagraph(page, fonts.regular, exclLine, y, 8, 2);
  if (!excl) {
    y -= 2;
    page.drawLine({
      start: { x: MARGIN_X, y },
      end: { x: PAGE_W - MARGIN_X, y },
      thickness: 0.7,
      color: RULE,
    });
    y -= 10;
  } else {
    y -= 6;
  }

  y -= 4;
  drawMixedRtl(page, fonts.bold, "חלק ב'", PAGE_W - MARGIN_X, y, 11);
  y -= 16;

  drawRow(
    page,
    fonts,
    [
      { label: 'שם קופ"ח', value: v(values, "hmo_name"), flex: 1 },
      { label: "סניף", value: v(values, "hmo_branch"), flex: 0.9 },
      { label: "מס' חבר", value: v(values, "member_number"), flex: 1 },
      { label: "שם המוסד", value: v(values, "institution_name"), flex: 1.2 },
    ],
    y,
  );
  y -= 20;

  drawMixedRtl(page, fonts.bold, "שמות נותני השירותים:", PAGE_W - MARGIN_X, y, 9);
  y -= 14;

  drawMixedRtl(page, fonts.regular, "רופאים:", PAGE_W - MARGIN_X, y, 8);
  y -= 14;
  drawRow(
    page,
    fonts,
    [
      { label: "1", value: v(values, "doctor_1") },
      { label: "2", value: v(values, "doctor_2") },
    ],
    y,
  );
  y -= 20;
  drawRow(
    page,
    fonts,
    [
      { label: "3", value: v(values, "doctor_3") },
      { label: "4", value: v(values, "doctor_4") },
    ],
    y,
  );
  y -= 18;

  drawMixedRtl(page, fonts.regular, "מכונים, מעבדות:", PAGE_W - MARGIN_X, y, 8);
  y -= 14;
  drawRow(
    page,
    fonts,
    [
      { label: "1", value: v(values, "lab_or_institute_1") },
      { label: "2", value: v(values, "lab_or_institute_2") },
    ],
    y,
  );
  y -= 20;
  drawRow(
    page,
    fonts,
    [
      { label: "3", value: v(values, "lab_or_institute_3") },
      { label: "4", value: v(values, "lab_or_institute_4") },
    ],
    y,
  );
  y -= 20;

  drawRow(
    page,
    fonts,
    [
      {
        label: 'מס\' אישי בצה"ל',
        value: v(values, "idf_personal_number"),
        flex: 1,
      },
      {
        label: 'שם קופ"ח קודמת',
        value: v(values, "previous_hmo_name"),
        flex: 1.2,
      },
    ],
    y,
  );
  y -= 18;

  drawMixedRtl(page, fonts.regular, "במקרה של חסוי:", PAGE_W - MARGIN_X, y, 8);
  y -= 14;
  drawRow(
    page,
    fonts,
    [
      { label: "שם האם", value: v(values, "ward_mother_name"), flex: 1.1 },
      { label: "ת.ז.", value: v(values, "ward_mother_id"), flex: 1 },
      { label: "שם האב", value: v(values, "ward_father_name"), flex: 1.1 },
      { label: "ת.ז.", value: v(values, "ward_father_id"), flex: 1 },
    ],
    y,
  );
  y -= 24;

  drawRow(
    page,
    fonts,
    [
      { label: "תאריך", value: v(values, "waiver_date"), flex: 0.9 },
      {
        label: "עד לחתימה ומס' ת.ז.",
        value: v(values, "witness_name_and_id"),
        flex: 1.6,
      },
      { label: "חתימה", value: "", flex: 1.1 },
    ],
    y,
  );
  y -= 12;
  drawMixedRtl(
    page,
    fonts.regular,
    SIGNATURE_NOTE,
    PAGE_W - MARGIN_X - 8,
    y,
    7,
    MUTED,
  );
  y -= 18;

  drawMixedCentered(page, fonts.bold, "ייפוי כוח", y, 11, PAGE_W);
  y -= 8;
  page.drawLine({
    start: { x: PAGE_W / 2 - 36, y },
    end: { x: PAGE_W / 2 + 36, y },
    thickness: 0.8,
    color: INK,
  });
  y -= 16;

  const poaName = v(values, "poa_authorized_name");
  const poaSentence = poaName
    ? `${POA_PREFIX} ${poaName} ${POA_SUFFIX}`
    : `${POA_PREFIX} ________________ ${POA_SUFFIX}`;
  y = drawParagraph(page, fonts.regular, poaSentence, y, 9, 2.5);
  y -= 10;

  drawRow(
    page,
    fonts,
    [
      { label: "תאריך", value: v(values, "poa_date"), flex: 1 },
      { label: "שם פרטי", value: v(values, "poa_first_name"), flex: 1.2 },
      { label: "חתימה", value: "", flex: 1.1 },
    ],
    y,
  );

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
