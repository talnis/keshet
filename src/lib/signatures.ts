/** Placement for drawn signature PNGs on the scanned template (PDF points). */
export type SignaturePlacement = {
  /** Left edge of the allowed blank. */
  x: number;
  /** Bottom of the underline — ink sits just above this. */
  lineY: number;
  /** Max width of the blank. */
  maxWidth: number;
  /** Max height above the line (must not hit content above). */
  maxHeight: number;
};

export type SignatureImages = {
  waiver: string | null;
  poa: string | null;
};

/**
 * Tight blanks just above each «חתימה» underline.
 * Ward row ≈ 261 / POA sentence ≈ 204 — keep maxHeight under that gap.
 */
export const WAIVER_SIGNATURE_BOX: SignaturePlacement = {
  x: 128,
  lineY: 251,
  maxWidth: 120,
  // Ward values sit ≈ 263 — stay below them.
  maxHeight: 10,
};

export const POA_SIGNATURE_BOX: SignaturePlacement = {
  x: 150,
  lineY: 194,
  maxWidth: 80,
  // POA sentence blank ≈ 204 — stay below it.
  maxHeight: 9,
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

/** Load a data-URL image in the browser. */
export function loadHtmlImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("לא ניתן לטעון את החתימה"));
    img.src = dataUrl;
  });
}

/**
 * Crop transparent margins so only ink remains. Returns PNG bytes + pixel size.
 * This stops empty pad space from pushing the scribble into text above the line.
 */
export async function cropSignatureToInk(dataUrl: string): Promise<{
  bytes: Uint8Array;
  width: number;
  height: number;
} | null> {
  const img = await loadHtmlImage(dataUrl);
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (!w || !h) return null;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0);

  const { data } = ctx.getImageData(0, 0, w, h);
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = data[(y * w + x) * 4 + 3];
      if (a > 16) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return null;

  const pad = 2;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad);
  maxY = Math.min(h - 1, maxY + pad);
  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;

  const out = document.createElement("canvas");
  out.width = cw;
  out.height = ch;
  const octx = out.getContext("2d");
  if (!octx) return null;
  octx.clearRect(0, 0, cw, ch);
  octx.drawImage(canvas, minX, minY, cw, ch, 0, 0, cw, ch);

  const blob = await new Promise<Blob | null>((resolve) =>
    out.toBlob((b) => resolve(b), "image/png"),
  );
  if (!blob) return null;
  return {
    bytes: new Uint8Array(await blob.arrayBuffer()),
    width: cw,
    height: ch,
  };
}
