/**
 * Preview: original template + spacious Part A / exclusion patches + sample fills.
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
const MUTED = rgb(0.25, 0.28, 0.3);
const RULE = rgb(0.15, 0.15, 0.15);
const WHITE = rgb(1, 1, 1);
const HEBREW_RE = /[\u0590-\u05FF]/;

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
  waiver_date: "14/12/2026",
  witness_name_and_id: "עד לדוגמה 333333333",
  poa_authorized_name: "רחל ישראלי",
  poa_date: "14/12/2026",
  poa_first_name: "ישראל",
};

function splitRuns(text) {
  const runs = [];
  for (const ch of text) {
    const hebrew = HEBREW_RE.test(ch);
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
function drawBlank(page, fonts, label, x, width, yLine) {
  page.drawLine({
    start: { x, y: yLine },
    end: { x: x + width, y: yLine },
    thickness: 0.85,
    color: RULE,
  });
  const lw = measure(fonts.regular, label, 7.5);
  drawMixedRtl(page, fonts.regular, label, x + (width + lw) / 2, yLine - 11, 7.5, MUTED);
}
function drawValue(page, fonts, value, x, maxWidth, y, size = 9) {
  if (!value) return;
  while (size > 6.5 && measure(fonts.bold, value, size) > maxWidth - 2) size -= 0.4;
  drawMixedRtl(page, fonts.bold, value, x + maxWidth - 1, y, size);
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
  x: 95,
  y: 608,
  width: pageWidth - 190,
  height: 100,
  color: WHITE,
  borderWidth: 0,
});
[
  ["שם משפחה", 400, 100],
  ["שם פרטי", 310, 85],
  ["תעודת זהות", 215, 90],
  ["שם האב", 120, 90],
].forEach(([label, x, w]) => drawBlank(page, fonts, label, x, w, 665));
[
  ["רחוב", 400, 100],
  ["מספר", 335, 58],
  ["עיר", 268, 60],
  ["מיקוד", 198, 62],
  ["טלפון", 120, 70],
].forEach(([label, x, w]) => drawBlank(page, fonts, label, x, w, 633));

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

drawValue(page, fonts, samples.last_name, 400, 100, 668);
drawValue(page, fonts, samples.first_name, 310, 85, 668);
drawValue(page, fonts, samples.id_number, 215, 90, 668);
drawValue(page, fonts, samples.father_name, 120, 90, 668);
drawValue(page, fonts, samples.street, 400, 100, 636);
drawValue(page, fonts, samples.house_number, 335, 58, 636);
drawValue(page, fonts, samples.city, 268, 60, 636);
drawValue(page, fonts, samples.zip_code, 198, 62, 636);
drawValue(page, fonts, samples.phone, 120, 70, 636);
drawMixedRtl(page, fonts.bold, samples.excluded_institutions, pageWidth - 125, 382, 8);
drawValue(page, fonts, samples.hmo_name, 420, 70, 348);
drawValue(page, fonts, samples.hmo_branch, 350, 55, 348);
drawValue(page, fonts, samples.member_number, 265, 70, 348);
drawValue(page, fonts, samples.institution_name, 125, 120, 348);
drawValue(page, fonts, samples.doctor_1, 310, 95, 318);
drawValue(page, fonts, samples.doctor_2, 175, 110, 318);
drawValue(page, fonts, samples.lab_or_institute_1, 310, 95, 278);
drawValue(page, fonts, samples.waiver_date, 415, 80, 200);
drawValue(page, fonts, samples.witness_name_and_id, 250, 150, 200);
drawValue(page, fonts, samples.poa_authorized_name, 210, 160, 155);
drawValue(page, fonts, samples.poa_date, 415, 80, 130);
drawValue(page, fonts, samples.poa_first_name, 285, 110, 130);

const out = "/tmp/keshet-template-preview.pdf";
fs.writeFileSync(out, await pdf.save());
console.log("wrote", out);
