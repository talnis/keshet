import type { FormFieldId } from "./formFields";

/** PDF points on the original A4 template (595.2 × 841.68). */
export type FieldCoord = {
  x: number;
  y: number;
  maxWidth: number;
  size?: number;
};

/**
 * Positions for values sitting just above each underline on the scan.
 * Part A identity/address rows are redrawn with extra gap (see fillPdf).
 */
export const FIELD_COORDS: Record<FormFieldId, FieldCoord> = {
  guardianship_case_and_date: { x: 124, y: 692, maxWidth: 200, size: 8 },
  last_name: { x: 400, y: 668, maxWidth: 100, size: 9 },
  first_name: { x: 310, y: 668, maxWidth: 85, size: 9 },
  id_number: { x: 215, y: 668, maxWidth: 90, size: 9 },
  father_name: { x: 120, y: 668, maxWidth: 90, size: 9 },
  street: { x: 400, y: 636, maxWidth: 100, size: 9 },
  house_number: { x: 335, y: 636, maxWidth: 58, size: 9 },
  city: { x: 268, y: 636, maxWidth: 60, size: 9 },
  zip_code: { x: 198, y: 636, maxWidth: 62, size: 9 },
  phone: { x: 120, y: 636, maxWidth: 70, size: 9 },
  excluded_institutions: { x: 120, y: 392, maxWidth: 280, size: 8 },
  hmo_name: { x: 420, y: 348, maxWidth: 70, size: 8 },
  hmo_branch: { x: 350, y: 348, maxWidth: 55, size: 8 },
  member_number: { x: 265, y: 348, maxWidth: 70, size: 8 },
  institution_name: { x: 125, y: 348, maxWidth: 120, size: 8 },
  doctor_1: { x: 310, y: 318, maxWidth: 95, size: 8 },
  doctor_2: { x: 175, y: 318, maxWidth: 110, size: 8 },
  doctor_3: { x: 310, y: 300, maxWidth: 95, size: 8 },
  doctor_4: { x: 175, y: 300, maxWidth: 110, size: 8 },
  lab_or_institute_1: { x: 310, y: 278, maxWidth: 95, size: 8 },
  lab_or_institute_2: { x: 175, y: 278, maxWidth: 110, size: 8 },
  lab_or_institute_3: { x: 310, y: 260, maxWidth: 95, size: 8 },
  lab_or_institute_4: { x: 175, y: 260, maxWidth: 110, size: 8 },
  idf_personal_number: { x: 380, y: 242, maxWidth: 110, size: 8 },
  previous_hmo_name: { x: 230, y: 242, maxWidth: 130, size: 8 },
  ward_mother_name: { x: 365, y: 222, maxWidth: 70, size: 8 },
  ward_mother_id: { x: 295, y: 222, maxWidth: 60, size: 8 },
  ward_father_name: { x: 200, y: 222, maxWidth: 70, size: 8 },
  ward_father_id: { x: 125, y: 222, maxWidth: 65, size: 8 },
  waiver_date: { x: 415, y: 200, maxWidth: 80, size: 8 },
  witness_name_and_id: { x: 250, y: 200, maxWidth: 150, size: 8 },
  poa_authorized_name: { x: 210, y: 155, maxWidth: 160, size: 9 },
  poa_date: { x: 415, y: 130, maxWidth: 80, size: 8 },
  poa_first_name: { x: 285, y: 130, maxWidth: 110, size: 8 },
};
