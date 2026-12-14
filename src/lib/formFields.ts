export type FieldType = "text" | "date" | "long";

export type FormFieldId =
  | "guardianship_case_and_date"
  | "last_name"
  | "first_name"
  | "id_number"
  | "father_name"
  | "street"
  | "house_number"
  | "city"
  | "zip_code"
  | "phone"
  | "excluded_institutions"
  | "hmo_name"
  | "hmo_branch"
  | "member_number"
  | "institution_name"
  | "doctor_1"
  | "doctor_2"
  | "doctor_3"
  | "doctor_4"
  | "lab_or_institute_1"
  | "lab_or_institute_2"
  | "lab_or_institute_3"
  | "lab_or_institute_4"
  | "idf_personal_number"
  | "previous_hmo_name"
  | "ward_mother_name"
  | "ward_mother_id"
  | "ward_father_name"
  | "ward_father_id"
  | "waiver_date"
  | "witness_name_and_id"
  | "poa_authorized_name"
  | "poa_date"
  | "poa_first_name";

export type FormValues = Record<FormFieldId, string>;

export type FieldDef = {
  id: FormFieldId;
  label: string;
  type: FieldType;
  hint?: string;
};

export type FormSection = {
  id: string;
  title: string;
  description?: string;
  fields: FieldDef[];
  columns?: 1 | 2 | 3 | 4 | 5;
};

export const EMPTY_VALUES: FormValues = {
  guardianship_case_and_date: "",
  last_name: "",
  first_name: "",
  id_number: "",
  father_name: "",
  street: "",
  house_number: "",
  city: "",
  zip_code: "",
  phone: "",
  excluded_institutions: "",
  hmo_name: "",
  hmo_branch: "",
  member_number: "",
  institution_name: "",
  doctor_1: "",
  doctor_2: "",
  doctor_3: "",
  doctor_4: "",
  lab_or_institute_1: "",
  lab_or_institute_2: "",
  lab_or_institute_3: "",
  lab_or_institute_4: "",
  idf_personal_number: "",
  previous_hmo_name: "",
  ward_mother_name: "",
  ward_mother_id: "",
  ward_father_name: "",
  ward_father_id: "",
  waiver_date: "",
  witness_name_and_id: "",
  poa_authorized_name: "",
  poa_date: "",
  poa_first_name: "",
};

export const FORM_SECTIONS: FormSection[] = [
  {
    id: "part-a-identity",
    title: "חלק א׳ — פרטי מזהה",
    description:
      "פרטי החתום מטה. במקרה של חסוי — מלאו גם את שדות האפוטרופוס/חסוי בהמשך.",
    columns: 2,
    fields: [
      {
        id: "guardianship_case_and_date",
        label: "מס׳ התיק בו מונה ותאריך המינוי",
        type: "text",
        hint: "רלוונטי בעיקר לחסוי / אפוטרופוס",
      },
      { id: "last_name", label: "שם משפחה", type: "text" },
      { id: "first_name", label: "שם פרטי", type: "text" },
      { id: "id_number", label: "תעודת זהות", type: "text" },
      { id: "father_name", label: "שם האב", type: "text" },
      { id: "street", label: "רחוב", type: "text" },
      { id: "house_number", label: "מספר", type: "text" },
      { id: "city", label: "עיר", type: "text" },
      { id: "zip_code", label: "מיקוד", type: "text" },
      { id: "phone", label: "טלפון", type: "text" },
    ],
  },
  {
    id: "part-a-exclusion",
    title: "מוסדות שאינם כלולים בוויתור",
    description:
      "למרות האמור בטופס, כתב ויתור הסודיות לא יחול על המוסדות שתציינו כאן.",
    columns: 1,
    fields: [
      {
        id: "excluded_institutions",
        label: "המוסדות הבאים",
        type: "long",
      },
    ],
  },
  {
    id: "part-b-hmo",
    title: "חלק ב׳ — קופת חולים ומוסד",
    columns: 2,
    fields: [
      { id: "hmo_name", label: 'שם קופ"ח', type: "text" },
      { id: "hmo_branch", label: "סניף", type: "text" },
      { id: "member_number", label: "מס׳ חבר", type: "text" },
      { id: "institution_name", label: "שם המוסד", type: "text" },
    ],
  },
  {
    id: "part-b-doctors",
    title: "שמות נותני השירותים — רופאים",
    columns: 2,
    fields: [
      { id: "doctor_1", label: "רופא 1", type: "text" },
      { id: "doctor_2", label: "רופא 2", type: "text" },
      { id: "doctor_3", label: "רופא 3", type: "text" },
      { id: "doctor_4", label: "רופא 4", type: "text" },
    ],
  },
  {
    id: "part-b-labs",
    title: "מכונים ומעבדות",
    columns: 2,
    fields: [
      { id: "lab_or_institute_1", label: "מכון / מעבדה 1", type: "text" },
      { id: "lab_or_institute_2", label: "מכון / מעבדה 2", type: "text" },
      { id: "lab_or_institute_3", label: "מכון / מעבדה 3", type: "text" },
      { id: "lab_or_institute_4", label: "מכון / מעבדה 4", type: "text" },
    ],
  },
  {
    id: "part-b-extra",
    title: "פרטים נוספים",
    columns: 2,
    fields: [
      { id: "idf_personal_number", label: 'מס׳ אישי בצה"ל', type: "text" },
      { id: "previous_hmo_name", label: 'שם קופ"ח קודמת', type: "text" },
    ],
  },
  {
    id: "part-b-ward",
    title: "במקרה של חסוי",
    description: "שם האם / האב ומספרי תעודת זהות.",
    columns: 2,
    fields: [
      { id: "ward_mother_name", label: "שם האם", type: "text" },
      { id: "ward_mother_id", label: "ת.ז. האם", type: "text" },
      { id: "ward_father_name", label: "שם האב", type: "text" },
      { id: "ward_father_id", label: "ת.ז. האב", type: "text" },
    ],
  },
  {
    id: "part-b-sign",
    title: "תאריך ועד לחתימה",
    description:
      "שורות החתימה ב‑PDF יישארו ריקות — להדפסה וחתימה ידנית.",
    columns: 2,
    fields: [
      { id: "waiver_date", label: "תאריך", type: "date" },
      {
        id: "witness_name_and_id",
        label: "עד לחתימה ומס׳ ת.ז.",
        type: "text",
      },
    ],
  },
  {
    id: "poa",
    title: "ייפוי כוח",
    description: "הריני מייפה את כוחו של האדם שלהלן לקבל את המידע המפורט בטופס.",
    columns: 2,
    fields: [
      {
        id: "poa_authorized_name",
        label: "מייפה את כוחו של",
        type: "text",
      },
      { id: "poa_date", label: "תאריך", type: "date" },
      { id: "poa_first_name", label: "שם פרטי", type: "text" },
    ],
  },
];

export function downloadFilename(values: FormValues): string {
  const first = values.first_name.trim();
  const last = values.last_name.trim();
  if (first || last) {
    return `${[first, last].filter(Boolean).join(" ")}.pdf`;
  }
  return "ויתור סודיות.pdf";
}
