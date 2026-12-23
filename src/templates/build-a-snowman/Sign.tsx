"use client";

import { useEffect, useRef } from "react";
import { artUrl, cornersOf } from "../_shared/scene/stage";
import { ART } from "./art-map";
import { layOut, type Line } from "./lettering";

const [BX, BY, BW, BH] = ART.cuts["sign-paint"];
const [a, , c] = cornersOf(ART, "sign");
/** What of the boards' face can be painted: the snow on top hangs a little over it, and he stands in front of its left edge. */
const FACE = { x: a.x + 35, y: a.y + 21, w: c.x - a.x - 58, h: c.y - a.y - 34 };
/** Dots of its canvas for one of the picture's. */
const K = 3;
const FONT = "var(--font-cover), var(--gift-font-hand)";

/**
 * The words painted on the boards. The boards were rendered twice, bare and painted all over: a letter is
 * as much of the painted ones as its shape lets through, so the grain, the joins and the lamplight run
 * through it as they run through the wood.
 */
export function SignWords({ children }: { children: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    let alive = true;
    const family = getComputedStyle(el).fontFamily;
    const paint = new Image();
    paint.src = artUrl(ART, "sign-paint");
    const draw = () => {
      if (!alive || !paint.naturalWidth) return;
      const { size, lines } = layOut(children, FACE.w, FACE.h, (text, px) => {
        g.font = `400 ${px}px ${family}`;
        const m = g.measureText(text);
        return { left: m.actualBoundingBoxLeft, right: m.actualBoundingBoxRight, up: m.actualBoundingBoxAscent, down: m.actualBoundingBoxDescent };
      });
      const write = (color: string, dy: number) => {
        g.setTransform(K, 0, 0, K, (FACE.x - BX) * K, (FACE.y - BY + dy) * K);
        g.fillStyle = color;
        g.font = `400 ${size}px ${family}`;
        lines.forEach((l: Line) => g.fillText(l.text, l.x, l.y));
      };
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, el.width, el.height);
      write("#000", 0);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "source-in";
      g.drawImage(paint, 0, 0, el.width, el.height);
      g.globalCompositeOperation = "source-atop";
      g.fillStyle = "rgba(255,240,210,.3)";
      g.fillRect(0, 0, el.width, el.height);
      // the paint has a thickness: a hair of shade under it
      g.globalCompositeOperation = "destination-over";
      write("rgba(18,8,3,.5)", 0.9);
    };
    Promise.all([paint.decode().catch(() => undefined), document.fonts?.load(`400 40px ${family}`, children).catch(() => undefined)]).then(draw);
    return () => {
      alive = false;
    };
  }, [children]);
  return (
    <>
      <canvas ref={canvas} aria-hidden="true" width={Math.round(BW * K)} height={Math.round(BH * K)} className="pointer-events-none absolute" style={{ left: BX, top: BY, width: BW, height: BH, fontFamily: FONT }} />
      <span className="sr-only" data-testid="snowman-sign">
        {children}
      </span>
    </>
  );
}
