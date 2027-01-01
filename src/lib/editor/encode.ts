/**
 * What this browser can really write a picture as. Asked for "image/webp", Safari (every iPhone
 * browser with it) writes a PNG instead and says nothing (caniuse: no version supports it, as of
 * Jan 2027). A photo as a PNG is several times the size, and PNG has no quality to turn down, so the
 * compressor shrank the photo itself, 5% a go, ten times over, and still uploaded megabytes. There an
 * opaque picture is written as a JPEG, and only one with see-through parts stays a PNG.
 */

let webp: boolean | undefined;

export function writesWebp(): boolean {
  if (webp === undefined) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    webp = canvas.toDataURL("image/webp").startsWith("data:image/webp");
  }
  return webp;
}

/** Long edge of the copy looked at for see-through parts: small enough to read at once, and a hole still shows. */
const ALPHA_EDGE = 256;

/** Whether any of a picture is see-through, which a JPEG would paint black. */
function seeThrough(source: CanvasImageSource, width: number, height: number): boolean {
  const scale = Math.min(1, ALPHA_EDGE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  // Can't look: keep the format that can't spoil the picture.
  if (!ctx) return true;
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  // Just under full, so the rounding at a scaled edge doesn't count as a hole.
  for (let i = 3; i < data.length; i += 4) if (data[i] < 250) return true;
  return false;
}

/** The type to write a photo as, for a browser that may not write WebP. */
export async function photoType(blob: Blob): Promise<"image/webp" | "image/jpeg" | "image/png"> {
  if (writesWebp()) return "image/webp";
  if (blob.type === "image/jpeg") return "image/jpeg";
  const bitmap = await createImageBitmap(blob);
  const clear = seeThrough(bitmap, bitmap.width, bitmap.height);
  bitmap.close();
  return clear ? "image/png" : "image/jpeg";
}

/** The canvas as a small file: WebP, or what `photoType` would pick where the browser can't write it. */
export function canvasToPhoto(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  const type = writesWebp() ? "image/webp" : seeThrough(canvas, canvas.width, canvas.height) ? "image/png" : "image/jpeg";
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}
