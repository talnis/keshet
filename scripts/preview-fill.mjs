import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb } from "pdf-lib";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN_X = 42;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const INK = rgb(0.08, 0.1, 0.12);
const MUTED = rgb(0.28, 0.32, 0.34);
const RULE = rgb(0.35, 0.38, 0.4);
const HEBREW_RE = /[\u0590-\u05FF]/;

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
  const width = measure(fonts, text, size);
  drawMixedAt(page, fonts, text, xRight - width, y, size, color);
}
function drawMixedCentered(page, fonts, text, y, size) {
  const width = measure(fonts, text, size);
  drawMixedAt(page, fonts, text, (PAGE_W - width) / 2, y, size);
}
function wrapMixed(fonts, text, size, maxWidth) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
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
function drawParagraph(page, fonts, text, yStart, size, lineGap) {
  let y = yStart;
  for (const line of wrapMixed(fonts, text, size, CONTENT_W)) {
    drawMixedRtl(page, fonts, line, PAGE_W - MARGIN_X, y, size);
    y -= size + lineGap;
  }
  return y;
}
function drawLabeledBlank(page, fonts, label, value, xLeft, width, yLine) {
  page.drawLine({
    start: { x: xLeft, y: yLine },
    end: { x: xLeft + width, y: yLine },
    thickness: 0.7,
    color: RULE,
  });
  if (value) {
    let size = 9;
    while (size > 6.5 && measure(fonts.bold, value, size) > width - 4) size -= 0.4;
    drawMixedRtl(page, fonts.bold, value, xLeft + width - 2, yLine + 2.5, size);
  }
  const lw = measure(fonts.regular, label, 7);
  drawMixedRtl(page, fonts.regular, label, xLeft + (width + lw) / 2, yLine - 11, 7, MUTED);
}
function drawRow(page, fonts, items, yLine) {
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
  hmo_name: "כללית",
  hmo_branch: "צפון",
  member_number: "998877",
  institution_name: "מרפאת דוגמה",
  waiver_date: "14/12/2026",
  witness_name_and_id: "עד לדוגמה 333333333",
  poa_authorized_name: "רחל ישראלי",
};

const pdf = await PDFDocument.create();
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
const page = pdf.addPage([PAGE_W, PAGE_H]);
let y = PAGE_H - 40;
drawMixedCentered(page, fonts.bold, "טופס בקשת מידע רפואי וויתור סודיות", y, 15);
y -= 28;
drawMixedRtl(page, fonts.bold, "חלק א'", PAGE_W - MARGIN_X, y, 11);
y -= 16;
y = drawParagraph(
  page,
  fonts.regular,
  "אני החתום מטה (במקרה של חסוי יש לציין בנוסף לפרטי זהותו את העובדה שהוא חסוי).",
  y,
  8,
  2.2,
);
y -= 8;
drawRow(
  page,
  fonts,
  [
    { label: "שם משפחה", value: samples.last_name },
    { label: "שם פרטי", value: samples.first_name },
    { label: "תעודת זהות", value: samples.id_number },
    { label: "שם האב", value: samples.father_name },
  ],
  y,
);
y -= 24;
drawRow(
  page,
  fonts,
  [
    { label: "רחוב", value: samples.street, flex: 1.3 },
    { label: "מספר", value: samples.house_number, flex: 0.7 },
    { label: "עיר", value: samples.city },
    { label: "מיקוד", value: samples.zip_code, flex: 0.9 },
    { label: "טלפון", value: samples.phone },
  ],
  y,
);
y -= 22;
y = drawParagraph(
  page,
  fonts.regular,
  'נותן בזה רשות לכל עובד רפואי ו/או מוסד רפואי לרבות קופות חולים למסור ל-מרכז יום צהלון (להלן: "המבקשים") את כל הפרטים המצויים בידי נותני השירותים.',
  y,
  8,
  2,
);
y -= 14;
drawMixedRtl(page, fonts.bold, "חלק ב'", PAGE_W - MARGIN_X, y, 11);
y -= 16;
drawRow(
  page,
  fonts,
  [
    { label: 'שם קופ"ח', value: samples.hmo_name },
    { label: "סניף", value: samples.hmo_branch },
    { label: "מס' חבר", value: samples.member_number },
    { label: "שם המוסד", value: samples.institution_name, flex: 1.2 },
  ],
  y,
);
y -= 28;
drawMixedCentered(page, fonts.bold, "ייפוי כוח", y, 11);
y -= 16;
y = drawParagraph(
  page,
  fonts.regular,
  `הריני מייפה את כוחו של: ${samples.poa_authorized_name} לקבל את המידע המפורט לעיל.`,
  y,
  9,
  2.5,
);
y -= 12;
drawRow(
  page,
  fonts,
  [
    { label: "תאריך", value: samples.waiver_date },
    { label: "עד לחתימה ומס' ת.ז.", value: samples.witness_name_and_id, flex: 1.5 },
    { label: "חתימה", value: "" },
  ],
  y,
);

const out = "/tmp/keshet-clean-preview.pdf";
fs.writeFileSync(out, await pdf.save());
console.log("wrote", out);
