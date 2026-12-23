"use client";

import { useEffect, useRef, type RefObject } from "react";
import { clamp } from "../_shared/scene/fit";
import { useSceneStage, type P2 } from "../_shared/scene/stage";
import { circling, HAUNTS, MOUTH, others, RISE, rising, shine, wander, type Written } from "./swarm";

/** One that can be caught. `held` follows the finger; `going` is on its way into the jar by itself. */
export type Bug = { mode: "free" | "held" | "going" | "jar"; x: number; y: number; hx: number; hy: number; fx: number; fy: number; t0: number };
export type Swarm = { bugs: Bug[]; /** When they were let go (ms), or null. */ off: number | null };
export const newSwarm = (caught: boolean, off: number | null): Swarm => ({
  bugs: HAUNTS.map((h, i) => {
    const p = caught ? circling(i, i * 1.3) : { x: h.x, y: h.y };
    return { mode: caught ? "jar" : "free", x: p.x, y: p.y, hx: 0, hy: 0, fx: 0, fy: 0, t0: 0 };
  }),
  off,
});
/** Seconds one takes from where it was touched to the bottom of the jar. */
const GO = 0.95;

/** A light with a hot heart and a soft ring, drawn once and stamped wherever one is needed. */
function lamp(size: number, heart: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  if (!g) return c;
  const r = size / 2;
  const f = g.createRadialGradient(r, r, 0, r, r, r);
  f.addColorStop(0, "rgba(255,255,226,1)");
  f.addColorStop(heart, "rgba(255,244,158,.96)");
  f.addColorStop(heart * 2, "rgba(238,222,92,.42)");
  f.addColorStop(0.55, "rgba(196,196,60,.1)");
  f.addColorStop(1, "rgba(160,170,40,0)");
  g.fillStyle = f;
  g.fillRect(0, 0, size, size);
  return c;
}

/**
 * Every light in the meadow, on one canvas laid over the part of the picture that shows. The six that
 * can be caught carry their buttons with them (`holds`).
 */
export function Flies({ swarm, holds, name, still, version }: { swarm: RefObject<Swarm>; holds: RefObject<(HTMLElement | null)[]>; name: Written | null; still: boolean; /** Changes when a still picture has to be drawn again. */ version: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { fit } = useSceneStage();
  const { s, x0, y0, x1, y1 } = fit;
  useEffect(() => {
    const c = canvas.current;
    const g = c?.getContext("2d");
    if (!c || !g) return;
    const k = s * Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.max(1, Math.round((x1 - x0) * k));
    c.height = Math.max(1, Math.round((y1 - y0) * k));
    const near = lamp(256, 0.09);
    const small = lamp(64, 0.2);
    const far = others(7);
    let id = 0;
    let before = performance.now();
    const stamp = (img: HTMLCanvasElement, x: number, y: number, r: number, a: number) => {
      if (a <= 0.01) return;
      g.globalAlpha = Math.min(1, a);
      g.drawImage(img, x - r, y - r, 2 * r, 2 * r);
    };
    const draw = (now: number) => {
      const t = still ? 3 : now / 1000;
      const dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, c.width, c.height);
      g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
      for (const f of far) stamp(small, f.x + 30 * Math.sin(t * 0.3 * f.w + f.o), f.y + 14 * Math.sin(t * 0.47 * f.w + f.o * 2), f.r * 2.6, 0.75 * clamp(Math.sin(t * f.w + f.o) * 1.6, 0, 1));
      const m = swarm.current;
      const gone = m.off === null ? 0 : still ? 9 : (now - m.off) / 1000;
      m.bugs.forEach((b, i) => {
        if (b.mode === "going") {
          const u = clamp((now - b.t0) / 1000 / GO, 0, 1);
          if (still || u >= 1) b.mode = "jar";
          else {
            // over the rim, and down
            const e = u * u * (3 - 2 * u);
            const inside = circling(i, t);
            const lip: P2 = { x: MOUTH.x, y: MOUTH.y - 70 };
            const v = 1 - e;
            b.x = v * v * v * b.fx + 3 * v * v * e * ((b.fx + lip.x) / 2) + 3 * v * e * e * lip.x + e * e * e * inside.x;
            b.y = v * v * v * b.fy + 3 * v * v * e * (Math.min(b.fy, lip.y) - 60) + 3 * v * e * e * lip.y + e * e * e * inside.y;
          }
        }
        if (b.mode !== "going") {
          const to: P2 = b.mode === "held" ? { x: b.hx, y: b.hy } : b.mode === "jar" ? circling(i, t) : still ? HAUNTS[i] : wander(i, t);
          const pull = still ? 1 : 1 - Math.exp(-dt * (b.mode === "held" ? 26 : b.mode === "jar" ? 3.4 : 2.2));
          b.x += (to.x - b.x) * pull;
          b.y += (to.y - b.y) * pull;
        }
        const bright = b.mode === "held" || b.mode === "going" ? 1 : shine(i, t);
        const size = (b.mode === "jar" ? 0.72 : HAUNTS[i].far) * 74;
        stamp(near, b.x, b.y, size * (0.86 + 0.14 * bright) * (b.mode === "held" ? 1.25 : 1), bright * clamp(1 - gone / 0.8, 0, 1));
        const el = holds.current[i];
        if (el) el.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px)`;
      });
      if (name && m.off !== null) {
        const r = clamp(name.gap * 1.75, 11, 24);
        for (const star of name.stars) {
          const u = clamp((gone - star.delay) / RISE.each, 0, 1);
          if (u <= 0) continue;
          const p = rising(star, u, t);
          const tw = 0.78 + 0.22 * Math.sin(t * 2.1 + star.o * 3);
          stamp(small, p.x, p.y, r * (1 + (1 - u) * 0.35), clamp(u * 7, 0, 1) * tw);
        }
      }
      g.globalAlpha = 1;
      if (!still) id = requestAnimationFrame(draw);
    };
    id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, [swarm, holds, name, still, version, s, x0, y0, x1, y1]);
  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute" style={{ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }} data-testid="fly-lights" />;
}
