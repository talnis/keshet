import type { FormFieldId } from "./formFields";

/** PDF points: x = left edge of blank, y = text baseline, maxWidth = blank width */
export type FieldCoord = {
  x: number;
  y: number;
  maxWidth: number;
  size?: number;
};

/**
 * Calibrated against the scanned A4 template (595.2 × 841.68 pts).
 * Values are placed above each underline; signature slots intentionally omitted.
 */
export const FIELD_COORDS: Record<FormFieldId, FieldCoord> = {
  guardianship_case_and_date: { x: 124.8, y: 688.8, maxWidth: 163.2, size: 8 },
  last_name: { x: 408.0, y: 680.4, maxWidth: 100.8, size: 9 },
  first_name: { x: 316.8, y: 680.4, maxWidth: 86.4, size: 9 },
  id_number: { x: 220.8, y: 680.4, maxWidth: 91.2, size: 9 },
  father_name: { x: 124.8, y: 680.4, maxWidth: 91.2, size: 9 },
  street: { x: 408.0, y: 649.3, maxWidth: 100.8, size: 9 },
  house_number: { x: 336.0, y: 649.3, maxWidth: 67.2, size: 9 },
  city: { x: 268.8, y: 649.3, maxWidth: 62.4, size: 9 },
  zip_code: { x: 196.8, y: 649.3, maxWidth: 67.2, size: 9 },
  phone: { x: 124.8, y: 649.3, maxWidth: 67.2, size: 9 },
  excluded_institutions: { x: 124.8, y: 388.9, maxWidth: 259.2, size: 8 },
  hmo_name: { x: 420.0, y: 360.1, maxWidth: 88.8, size: 9 },
  hmo_branch: { x: 348.0, y: 360.1, maxWidth: 64.8, size: 9 },
  member_number: { x: 264.0, y: 360.1, maxWidth: 76.8, size: 9 },
  institution_name: { x: 124.8, y: 360.1, maxWidth: 134.4, size: 9 },
  doctor_1: { x: 307.2, y: 331.3, maxWidth: 96.0, size: 8 },
  doctor_2: { x: 172.8, y: 331.3, maxWidth: 110.4, size: 8 },
  doctor_3: { x: 307.2, y: 316.9, maxWidth: 96.0, size: 8 },
  doctor_4: { x: 172.8, y: 316.9, maxWidth: 110.4, size: 8 },
  lab_or_institute_1: { x: 307.2, y: 307.4, maxWidth: 96.0, size: 8 },
  lab_or_institute_2: { x: 172.8, y: 307.4, maxWidth: 110.4, size: 8 },
  lab_or_institute_3: { x: 307.2, y: 293.0, maxWidth: 96.0, size: 8 },
  lab_or_institute_4: { x: 172.8, y: 293.0, maxWidth: 110.4, size: 8 },
  idf_personal_number: { x: 384.0, y: 278.6, maxWidth: 124.8, size: 8 },
  previous_hmo_name: { x: 240.0, y: 278.6, maxWidth: 132.0, size: 8 },
  ward_mother_name: { x: 372.0, y: 260.6, maxWidth: 72.0, size: 8 },
  ward_mother_id: { x: 300.0, y: 260.6, maxWidth: 64.8, size: 8 },
  ward_father_name: { x: 204.0, y: 260.6, maxWidth: 72.0, size: 8 },
  ward_father_id: { x: 124.8, y: 260.6, maxWidth: 72.0, size: 8 },
  waiver_date: { x: 420.0, y: 247.4, maxWidth: 88.8, size: 9 },
  witness_name_and_id: { x: 252.0, y: 247.4, maxWidth: 156.0, size: 8 },
  poa_authorized_name: { x: 216.0, y: 212.6, maxWidth: 156.0, size: 9 },
  poa_date: { x: 420.0, y: 193.4, maxWidth: 88.8, size: 9 },
  poa_first_name: { x: 288.0, y: 193.4, maxWidth: 120.0, size: 9 },
};
