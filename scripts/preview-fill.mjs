/**
 * Preview: original template + exclusion patch + sample fills.
 * Run: node scripts/preview-fill.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb } from "pdf-lib";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const INK = rgb(0.08, 0.1, 0.12);
const RULE = rgb(0.15, 0.15, 0.15);
const WHITE = rgb(1, 1, 1);
const HEBREW_RE = /[\u0590-\u05FF]/;
const HEBREW_NEUTRAL_RE = /[\s.,\-/\\"׳״'’:;()]/;

/** Mirrors src/lib/fieldCoords.ts */
const FIELD_COORDS = {
  last_name: { x: 403, y: 671, maxWidth: 72, size: 9 },
  first_name: { x: 312, y: 671, maxWidth: 77, size: 9 },
  id_number: { x: 213, y: 671, maxWidth: 87, size: 9 },
  father_name: { x: 126, y: 671, maxWidth: 78, size: 9 },
  street: { x: 367, y: 641, maxWidth: 108, size: 9 },
  house_number: { x: 327, y: 641, maxWidth: 31, size: 9 },
  city: { x: 256, y: 641, maxWidth: 62, size: 9 },
  zip_code: { x: 198, y: 641, maxWidth: 50, size: 9 },
  phone: { x: 126, y: 641, maxWidth: 68, size: 9 },
  hmo_name: { x: 393, y: 352, maxWidth: 42, size: 8 },
  hmo_branch: { x: 336, y: 352, maxWidth: 36, size: 8 },
  member_number: { x: 233, y: 352, maxWidth: 67, size: 8 },
  institution_name: { x: 126, y: 352, maxWidth: 63, size: 8 },
  doctor_1: { x: 307, y: 322, maxWidth: 68, size: 8 },
  doctor_2: { x: 223, y: 322, maxWidth: 73, size: 8 },
  doctor_3: { x: 307, y: 312, maxWidth: 68, size: 8 },
  doctor_4: { x: 223, y: 312, maxWidth: 73, size: 8 },
  lab_or_institute_1: { x: 307, y: 302, maxWidth: 68, size: 8 },
  lab_or_institute_2: { x: 223, y: 302, maxWidth: 73, size: 8 },
  lab_or_institute_3: { x: 307, y: 292, maxWidth: 68, size: 8 },
  lab_or_institute_4: { x: 223, y: 292, maxWidth: 73, size: 8 },
  idf_personal_number: { x: 334, y: 273, maxWidth: 78, size: 8 },
  previous_hmo_name: { x: 191, y: 273, maxWidth: 72, size: 8 },
  ward_mother_name: { x: 338, y: 263, maxWidth: 36, size: 8 },
  ward_mother_id: { x: 267, y: 263, maxWidth: 51, size: 8 },
  ward_father_name: { x: 190, y: 263, maxWidth: 42, size: 8 },
  ward_father_id: { x: 124, y: 263, maxWidth: 47, size: 8 },
  waiver_date: { x: 402, y: 253, maxWidth: 72, size: 8 },
  witness_name_and_id: { x: 250, y: 253, maxWidth: 140, size: 8 },
  poa_authorized_name: { x: 264, y: 206, maxWidth: 113, size: 9 },
  poa_date: { x: 402, y: 196, maxWidth: 72, size: 8 },
  poa_first_name: { x: 254, y: 196, maxWidth: 139, size: 8 },
};

const samples = {
  last_name: "ישראלי",
  first_name: "ישראל",
  id_number: "123456789",
  father_name: "אברהם",
  street: "הרצל",
  house_number: "12",
  city: "תל אביב",
  zip_code: "6100000",
  phone: "050-1234567",
  excluded_institutions: "בית חולים לדוגמה",
  hmo_name: "כללית",
  hmo_branch: "צפון",
  member_number: "998877",
  institution_name: "מרפאת דוגמה",
  doctor_1: 'ד"ר כהן',
  doctor_2: 'ד"ר לוי',
  lab_or_institute_1: "מכון דימות",
  idf_personal_number: "1234567",
  previous_hmo_name: "מכבי",
  ward_mother_name: "שרה",
  ward_mother_id: "111",
  ward_father_name: "דוד",
  ward_father_id: "222",
  waiver_date: "14/12/2026",
  witness_name_and_id: "עד לדוגמה 333333333",
  poa_authorized_name: "רחל ישראלי",
  poa_date: "14/12/2026",
  poa_first_name: "ישראל",
};

function splitRuns(text) {
  const chars = [...text];
  const runs = [];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    let hebrew = HEBREW_RE.test(ch);
    if (!hebrew && HEBREW_NEUTRAL_RE.test(ch)) {
      const prev = runs[runs.length - 1];
      const nextHeb = chars.slice(i + 1).some((c) => HEBREW_RE.test(c));
      if (prev?.hebrew || nextHeb) hebrew = true;
    }
    const last = runs[runs.length - 1];
    if (last && last.hebrew === hebrew) last.text += ch;
    else runs.push({ text: ch, hebrew });
  }
  return runs;
}
function fontFor(fonts, hebrew) {
  return hebrew ? fonts.hebrew : fonts.latin;
}
function measure(fonts, text, size) {
  return splitRuns(text).reduce(
    (w, run) => w + fontFor(fonts, run.hebrew).widthOfTextAtSize(run.text, size),
    0,
  );
}
function drawMixedAt(page, fonts, text, x, y, size, color = INK) {
  let cursor = x;
  for (const run of splitRuns(text)) {
    const font = fontFor(fonts, run.hebrew);
    page.drawText(run.text, { x: cursor, y, size, font, color });
    cursor += font.widthOfTextAtSize(run.text, size);
  }
}
function drawMixedRtl(page, fonts, text, xRight, y, size, color = INK) {
  drawMixedAt(page, fonts, text, xRight - measure(fonts, text, size), y, size, color);
}
function drawValue(page, fonts, id, value) {
  if (!value) return;
  const coord = FIELD_COORDS[id];
  let size = coord.size ?? 9;
  while (size > 6.5 && measure(fonts.bold, value, size) > coord.maxWidth - 2) {
    size -= 0.4;
  }
  drawMixedRtl(page, fonts.bold, value, coord.x + coord.maxWidth - 1, coord.y, size);
}

const pdf = await PDFDocument.load(
  fs.readFileSync(path.join(root, "public/templates/medical-waiver.pdf")),
);
pdf.registerFontkit(fontkit);
const pair = async (heb, lat) => ({
  hebrew: await pdf.embedFont(fs.readFileSync(path.join(root, "public/fonts", heb)), {
    subset: true,
  }),
  latin: await pdf.embedFont(fs.readFileSync(path.join(root, "public/fonts", lat)), {
    subset: true,
  }),
});
const fonts = {
  regular: await pair("NotoSansHebrew-Regular.ttf", "NotoSans-Regular.ttf"),
  bold: await pair("NotoSansHebrew-Bold.ttf", "NotoSans-Bold.ttf"),
};
const page = pdf.getPages()[0];
const pageWidth = page.getWidth();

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
  "למרות המידע לעיל לא יחול כתב ויתור סודיות זה על המוסדות הבאים:",
  pageWidth - 110,
  392,
  8,
);
page.drawLine({
  start: { x: 120, y: 380 },
  end: { x: pageWidth - 120, y: 380 },
  thickness: 0.85,
  color: RULE,
});

for (const [id, value] of Object.entries(samples)) {
  if (id === "excluded_institutions") {
    drawMixedRtl(page, fonts.bold, value, pageWidth - 125, 382, 8);
    continue;
  }
  drawValue(page, fonts, id, value);
}

const out = "/tmp/keshet-template-preview.pdf";
fs.writeFileSync(out, await pdf.save());
console.log("wrote", out);
