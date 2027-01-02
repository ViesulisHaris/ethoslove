import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * Safari writes a PNG when a canvas is asked for WebP, so every photo picked on an iPhone went up as
 * a shrunken PNG of megabytes. These hold what a photo is written as on a browser of each kind, and
 * that only a few photos are decoded at once.
 */
const compress = vi.fn();
vi.mock("browser-image-compression", () => ({ default: compress }));
/** The first thing done to a photo once it has its turn. */
const isHeif = vi.fn(async () => false);
vi.mock("@/lib/editor/heic", () => ({ isHeif, heicToJpeg: vi.fn() }));

/** A browser that can or can't write WebP, looking at a picture whose every pixel has this opacity. */
function browser({ webp, alpha = 255 }: { webp: boolean; alpha?: number }) {
  const canvas = () => ({
    width: 0,
    height: 0,
    toDataURL: (type: string) => `data:${type === "image/webp" && !webp ? "image/png" : type};base64,`,
    toBlob: (done: (b: Blob) => void, type: string) => done(new Blob(["x"], { type: type === "image/webp" && !webp ? "image/png" : type })),
    getContext: () => ({
      drawImage: () => {},
      getImageData: (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4).fill(alpha) }),
    }),
  });
  vi.stubGlobal("document", { createElement: canvas });
  vi.stubGlobal("createImageBitmap", async () => ({ width: 800, height: 600, close: () => {} }));
  return canvas() as unknown as HTMLCanvasElement;
}

async function load() {
  vi.resetModules();
  return { ...(await import("@/lib/editor/encode")), ...(await import("@/lib/editor/image")) };
}

afterEach(() => {
  vi.unstubAllGlobals();
  compress.mockReset();
});

describe("what a picked photo is written as", () => {
  it("is WebP where the browser can write it", async () => {
    browser({ webp: true });
    const { photoType } = await load();
    expect(await photoType(new Blob([], { type: "image/jpeg" }))).toBe("image/webp");
    expect(await photoType(new Blob([], { type: "image/png" }))).toBe("image/webp");
  });

  it("is a JPEG on Safari, for a photo and for an opaque screenshot", async () => {
    browser({ webp: false });
    const { photoType } = await load();
    expect(await photoType(new Blob([], { type: "image/jpeg" }))).toBe("image/jpeg");
    expect(await photoType(new Blob([], { type: "image/png" }))).toBe("image/jpeg");
  });

  it("stays a PNG on Safari when parts of it are see-through", async () => {
    browser({ webp: false, alpha: 0 });
    const { photoType } = await load();
    expect(await photoType(new Blob([], { type: "image/png" }))).toBe("image/png");
  });

  it("holds for a rotated photo and a video's poster too", async () => {
    for (const [kind, type] of [
      [{ webp: true }, "image/webp"],
      [{ webp: false }, "image/jpeg"],
      [{ webp: false, alpha: 0 }, "image/png"],
    ] as const) {
      const canvas = browser(kind);
      canvas.width = 800;
      canvas.height = 600;
      const { canvasToPhoto } = await load();
      expect((await canvasToPhoto(canvas, 0.85))?.type).toBe(type);
    }
  });
});

describe("photos picked together", () => {
  it("are prepared three at a time, and one that fails gives its place to the next", async () => {
    browser({ webp: true });
    const { processImageFile } = await load();
    const running: (() => void)[] = [];
    isHeif.mockImplementation(() => new Promise((_, reject) => running.push(() => reject(new Error("unreadable")))));
    const settle = () => new Promise((r) => setTimeout(r, 5));

    const all = Promise.allSettled(Array.from({ length: 5 }, (_, i) => processImageFile(new File(["x"], `${i}.jpg`, { type: "image/jpeg" }))));
    await settle();
    expect(running).toHaveLength(3);
    running[0]();
    await settle();
    expect(running).toHaveLength(4);
    running[1]();
    await settle();
    expect(running).toHaveLength(5);
    running.slice(2).forEach((end) => end());
    await all;

    // Every place is free again: the next one starts at once, and is written out.
    isHeif.mockImplementation(async () => false);
    compress.mockImplementation(async (_file: Blob, options: { fileType: string }) => new Blob(["x"], { type: options.fileType }));
    expect((await processImageFile(new File(["x"], "next.jpg", { type: "image/jpeg" }))).blob.type).toBe("image/webp");
  });
});
