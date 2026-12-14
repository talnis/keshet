/** Placement for drawn signature PNGs on the scanned template (PDF points). */
export type SignaturePlacement = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type SignatureImages = {
  waiver: string | null;
  poa: string | null;
};

/** Left-side חתימה on the waiver signature row. */
export const WAIVER_SIGNATURE_BOX: SignaturePlacement = {
  x: 126,
  y: 232,
  width: 110,
  height: 30,
};

/** Left-side חתימה on the ייפוי כוח footer row. */
export const POA_SIGNATURE_BOX: SignaturePlacement = {
  x: 149,
  y: 175,
  width: 78,
  height: 28,
};

export function todayIsoLocal(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayDisplayLocal(): string {
  const [y, m, d] = todayIsoLocal().split("-");
  return `${d}/${m}/${y}`;
}
