"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import type { GiftPhoto } from "@/lib/gift/schema";
import { drawPrint, type Turn } from "../_shared/scene/sphere";
import { artUrl, useSceneStage } from "../_shared/scene/stage";
import type { OrnamentFields } from "./schema";
import { ART } from "./art-map";
import { MAX_ROUND, PRINT, paintPrint } from "./print";

const [BX, BY, BW, BH] = ART.cuts["body-dark"];
/** Its middle and half its width, inside its own box. */
const CX = ART.at.ball[0] - BX;
const CY = ART.at.ball[1] - BY;
const R = ART.at.ballEdge[0] - ART.at.ball[0];

const load = (src: string) => {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  return img;
};

export type BallState = { turn: Turn; /** 0: the tree is dark. 1: it is lit. */ lit: number };

/**
 * The ball: its print turned to where it is, under the light the render threw on a white one (its
 * shade multiplied over the lacquer, its shine laid on top), so that the words and photos turn and the
 * light stays where it is. `draw` is handed to the parent, which turns it.
 */
export function Ball({ state, drawRef, fields, line, names, photos, seed }: { state: RefObject<BallState>; drawRef: RefObject<(() => void) | null>; fields: OrnamentFields; line: string; names: string; photos: readonly GiftPhoto[]; seed: number }) {
  const { fit } = useSceneStage();
  const canvas = useRef<HTMLCanvasElement>(null);
  const print = useRef<HTMLCanvasElement | null>(null);
  const spare = useRef<HTMLCanvasElement | null>(null);
  const light = useRef<Record<string, HTMLImageElement>>({});
  const urls = photos.slice(0, MAX_ROUND).map((p) => p.url).join("\n");

  const draw = useCallback(() => {
    const c = canvas.current;
    const p = print.current;
    const ctx = c?.getContext("2d");
    if (!c || !p || !ctx) return;
    const k = c.width / BW;
    const { turn, lit } = state.current;
    const pass = (g: CanvasRenderingContext2D, tone: "dark" | "lit") => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      g.clearRect(0, 0, c.width, c.height);
      drawPrint(g, p, turn, CX * k, CY * k, R * k * 1.004);
      const body = light.current[`body-${tone}`];
      const gloss = light.current[`gloss-${tone}`];
      if (body?.naturalWidth) {
        g.globalCompositeOperation = "multiply";
        g.drawImage(body, 0, 0, c.width, c.height);
        g.globalCompositeOperation = "destination-in";
        g.drawImage(body, 0, 0, c.width, c.height);
      }
      if (gloss?.naturalWidth) {
        g.globalCompositeOperation = "screen";
        g.drawImage(gloss, 0, 0, c.width, c.height);
      }
      g.globalCompositeOperation = "source-over";
    };
    if (lit <= 0 || lit >= 1) {
      pass(ctx, lit >= 1 ? "lit" : "dark");
      return;
    }
    pass(ctx, "dark");
    const s = (spare.current ??= document.createElement("canvas"));
    if (s.width !== c.width) {
      s.width = c.width;
      s.height = c.height;
    }
    const sg = s.getContext("2d");
    if (!sg) return;
    pass(sg, "lit");
    ctx.globalAlpha = lit;
    ctx.drawImage(s, 0, 0);
    ctx.globalAlpha = 1;
  }, [state]);

  useEffect(() => {
    drawRef.current = draw;
    return () => {
      drawRef.current = null;
    };
  }, [draw, drawRef]);

  // the canvas as sharp as the screen, never more than there is in the picture
  const px = Math.round(Math.min(720, BW * fit.s * Math.min(3, typeof window === "undefined" ? 2 : window.devicePixelRatio || 1)));
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    c.width = px;
    c.height = Math.round((px * BH) / BW);
    draw();
  }, [px, draw]);

  useEffect(() => {
    let alive = true;
    for (const name of ["body-dark", "body-lit", "gloss-dark", "gloss-lit"]) {
      const img = (light.current[name] ??= load(artUrl(ART, name)));
      img.decode().then(() => alive && draw()).catch(() => undefined);
    }
    return () => {
      alive = false;
    };
  }, [draw]);

  const { look, year } = fields;
  useEffect(() => {
    let alive = true;
    const p = (print.current ??= Object.assign(document.createElement("canvas"), { width: PRINT.w, height: PRINT.h }));
    const g = p.getContext("2d");
    if (!g || !canvas.current) return;
    const css = getComputedStyle(canvas.current);
    const display = css.getPropertyValue("--gift-font-display").trim() || "Georgia, serif";
    const body = css.getPropertyValue("--gift-font-body").trim() || "sans-serif";
    const imgs = urls ? urls.split("\n").map(load) : [];
    const paint = () => {
      if (!alive) return;
      paintPrint(g, { look, line, names, year: year.trim(), photos: imgs, display, body, seed });
      draw();
    };
    paint();
    imgs.forEach((img) => img.decode().then(paint).catch(() => undefined));
    // the letters again once their own font is here
    Promise.all([document.fonts?.load(`600 80px ${display}`, line), document.fonts?.load(`500 40px ${body}`, names)]).then(paint).catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [look, line, names, year, urls, seed, draw]);

  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute" style={{ left: BX, top: BY, width: BW, height: BH }} />;
}
