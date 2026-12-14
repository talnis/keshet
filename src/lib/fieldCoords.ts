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
 * Coordinates measured from the template underlines (pdf-lib origin bottom-left).
 */
export const FIELD_COORDS: Record<FormFieldId, FieldCoord> = {
  // Web-only note; not drawn on the scanned Part A (no dedicated blank).
  guardianship_case_and_date: { x: 124, y: 692, maxWidth: 200, size: 8 },

  // Part A identity row (underline ≈ 668.9)
  last_name: { x: 403, y: 671, maxWidth: 72, size: 9 },
  first_name: { x: 312, y: 671, maxWidth: 77, size: 9 },
  id_number: { x: 213, y: 671, maxWidth: 87, size: 9 },
  father_name: { x: 126, y: 671, maxWidth: 78, size: 9 },

  // Part A address row (underline ≈ 639.4)
  street: { x: 367, y: 641, maxWidth: 108, size: 9 },
  house_number: { x: 327, y: 641, maxWidth: 31, size: 9 },
  city: { x: 256, y: 641, maxWidth: 62, size: 9 },
  zip_code: { x: 198, y: 641, maxWidth: 50, size: 9 },
  phone: { x: 126, y: 641, maxWidth: 68, size: 9 },

  // Exclusion write-in (patched line in fillPdf)
  excluded_institutions: { x: 120, y: 382, maxWidth: 340, size: 8 },

  // Part B HMO row (underline ≈ 349.5)
  hmo_name: { x: 393, y: 352, maxWidth: 42, size: 8 },
  hmo_branch: { x: 336, y: 352, maxWidth: 36, size: 8 },
  member_number: { x: 233, y: 352, maxWidth: 67, size: 8 },
  institution_name: { x: 126, y: 352, maxWidth: 63, size: 8 },

  // Doctors (underlines ≈ 319.5 / 309.6)
  doctor_1: { x: 307, y: 322, maxWidth: 68, size: 8 },
  doctor_2: { x: 223, y: 322, maxWidth: 73, size: 8 },
  doctor_3: { x: 307, y: 312, maxWidth: 68, size: 8 },
  doctor_4: { x: 223, y: 312, maxWidth: 73, size: 8 },

  // Labs (underlines ≈ 300.1 / 290.3)
  lab_or_institute_1: { x: 307, y: 302, maxWidth: 68, size: 8 },
  lab_or_institute_2: { x: 223, y: 302, maxWidth: 73, size: 8 },
  lab_or_institute_3: { x: 307, y: 292, maxWidth: 68, size: 8 },
  lab_or_institute_4: { x: 223, y: 292, maxWidth: 73, size: 8 },

  // IDF / previous HMO (underline ≈ 270.9)
  idf_personal_number: { x: 334, y: 273, maxWidth: 78, size: 8 },
  previous_hmo_name: { x: 191, y: 273, maxWidth: 72, size: 8 },

  // Ward parents (underline ≈ 261.2)
  ward_mother_name: { x: 338, y: 263, maxWidth: 36, size: 8 },
  ward_mother_id: { x: 267, y: 263, maxWidth: 51, size: 8 },
  ward_father_name: { x: 190, y: 263, maxWidth: 42, size: 8 },
  ward_father_id: { x: 124, y: 263, maxWidth: 47, size: 8 },

  // Waiver date / witness (long underline ≈ 250.8)
  waiver_date: { x: 402, y: 253, maxWidth: 72, size: 8 },
  witness_name_and_id: { x: 250, y: 253, maxWidth: 140, size: 8 },

  // POA authorized name (underline ≈ 203.9)
  poa_authorized_name: { x: 264, y: 206, maxWidth: 113, size: 9 },

  // POA footer (underline ≈ 194.0)
  poa_date: { x: 402, y: 196, maxWidth: 72, size: 8 },
  poa_first_name: { x: 254, y: 196, maxWidth: 139, size: 8 },
};
