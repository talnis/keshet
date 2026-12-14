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

/**
 * Sit just above the scanned underline — never cover the line or the
 * «חתימה» label underneath it. pdf-lib y is the image bottom edge.
 */
export const WAIVER_SIGNATURE_BOX: SignaturePlacement = {
  // Underline ≈ 251; label «חתימה» sits below it — keep ink above the rule.
  x: 130,
  y: 253,
  width: 100,
  height: 20,
};

export const POA_SIGNATURE_BOX: SignaturePlacement = {
  // Underline ≈ 194; label «חתימה» below.
  x: 152,
  y: 196,
  width: 72,
  height: 18,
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
