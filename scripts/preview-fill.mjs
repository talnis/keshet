/**
 * Node preview: fill sample values onto the template and write /tmp/keshet-preview.pdf
 * Run: node scripts/preview-fill.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fontkit from "@pdf-lib/fontkit";
import bidiFactory from "bidi-js";
import { PDFDocument, rgb } from "pdf-lib";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const bidi = bidiFactory();

const COORDS = JSON.parse(
  fs.readFileSync("/tmp/field-coords.json", "utf8"),
);

const samples = {
  guardianship_case_and_date: "12345 / 01.01.2020",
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
  doctor_1: "ד״ר כהן",
  doctor_2: "ד״ר לוי",
  doctor_3: "",
  doctor_4: "",
  lab_or_institute_1: "מכון דימות",
  lab_or_institute_2: "",
  lab_or_institute_3: "",
  lab_or_institute_4: "",
  idf_personal_number: "1234567",
  previous_hmo_name: "מכבי",
  ward_mother_name: "שרה",
  ward_mother_id: "111111111",
  ward_father_name: "דוד",
  ward_father_id: "222222222",
  waiver_date: "14/12/2026",
  witness_name_and_id: "עד לדוגמה 333333333",
  poa_authorized_name: "רחל ישראלי",
  poa_date: "14/12/2026",
  poa_first_name: "ישראל",
};

function shape(text) {
  const levels = bidi.getEmbeddingLevels(text, "rtl");
  return bidi.getReorderedString(text, levels);
}

const template = fs.readFileSync(
  path.join(root, "public/templates/medical-waiver.pdf"),
);
const fontBytes = fs.readFileSync(
  path.join(root, "public/fonts/NotoSansHebrew-Regular.ttf"),
);

const pdf = await PDFDocument.load(template);
pdf.registerFontkit(fontkit);
const font = await pdf.embedFont(fontBytes, { subset: true });
const page = pdf.getPages()[0];

for (const [id, raw] of Object.entries(samples)) {
  if (!raw || !COORDS[id]) continue;
  const [x, y, maxWidth] = COORDS[id];
  let size = 9;
  const text = shape(raw);
  while (size > 6 && font.widthOfTextAtSize(text, size) > maxWidth) size -= 0.5;
  const width = font.widthOfTextAtSize(text, size);
  page.drawText(text, {
    x: x + maxWidth - width,
    y,
    size,
    font,
    color: rgb(0.8, 0.1, 0.1),
  });
}

const out = "/tmp/keshet-preview.pdf";
fs.writeFileSync(out, await pdf.save());
console.log("wrote", out);
