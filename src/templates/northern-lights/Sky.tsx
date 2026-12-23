"use client";

import { useEffect, useMemo, useRef, type CSSProperties, type RefObject } from "react";
import { mulberry32 } from "../_shared/random";
import { artUrl, useSceneStage } from "../_shared/scene/stage";
import type { Fit } from "../_shared/scene/fit";
import { ART } from "./art-map";
import { COLOURS, rayPicture, wave, type Ray } from "./curtains";
import type { LightsFields } from "./schema";

/** Where the sky ends for the canvas: a little under the horizon, behind the trees. */
const FOOT = 1010;
const [LX, LY, LW, LH] = ART.cuts.lake;

/** The lights and their mirror in the ice. Drawn small and let up large: they are soft all through. */
export function Lights({ raysRef, fixed, colour, still }: { raysRef: RefObject<Ray[]>; /** A sky that is not drawn by anybody: the editor's picture. */ fixed?: readonly Ray[]; colour: LightsFields["lights"]; still: boolean }) {
  const { fit } = useSceneStage();
  const sky = useRef<HTMLCanvasElement>(null);
  const ice = useRef<HTMLCanvasElement>(null);
  const x0 = Math.max(0, Math.floor(fit.x0));
  const x1 = Math.min(ART.w, Math.ceil(fit.x1));
  const w = Math.max(1, x1 - x0);
  /** Pixels of the canvas for one of the picture's. */
  const k = w > 1300 ? 0.32 : 0.46;
  /** On a wide sky the same number of rays stand further apart: each is a little wider, and gives more. */
  const gain = Math.min(1.7, Math.max(1, w / 900));
  useEffect(() => {
    const a = sky.current;
    const b = ice.current;
    const g = a?.getContext("2d");
    const m = b?.getContext("2d");
    if (!a || !b || !g || !m) return;
    const ray = rayPicture(COLOURS[colour]);
    a.width = Math.round(w * k);
    a.height = Math.round(FOOT * k);
    b.width = Math.round(w * k * 0.5);
    b.height = Math.round(LH * k * 0.5);
    let id = 0;
    let last = -1e9;
    let drawn = 0;
    const frame = (now: number) => {
      id = still ? 0 : requestAnimationFrame(frame);
      // thirty times a second is all a slow light needs
      if (now - last < 30) return;
      last = now;
      const all = fixed ?? raysRef.current;
      if (!all.length && !drawn) return;
      drawn = all.length;
      const t = still ? 12 : now / 1000;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, a.width, a.height);
      g.globalCompositeOperation = "lighter";
      g.setTransform(k, 0, 0, k, -x0 * k, 0);
      for (const r of all) {
        const age = still ? 9 : Math.max(0, (now - r.born) / 1000);
        const up = Math.min(1, age / 0.9);
        const ease = up * (2 - up);
        // three things move it: the whole curtain sways, the light runs along it, and each ray shivers
        const x = r.x + Math.sin(t * 0.32 + r.x * 0.006) * 16;
        const y = r.y + Math.sin(t * 0.24 + r.x * 0.009) * 14;
        const run = wave(r.x * 0.012 + t * 0.42);
        const shiver = wave(r.seed + t * 0.7);
        const h = r.h * (0.45 + 0.55 * ease) * (0.72 + 0.5 * run);
        g.globalAlpha = Math.min(1, (0.05 + 0.18 * run * run + 0.07 * shiver) * gain * ease + 0.35 * Math.max(0, 1 - age / 0.5) * 0.4);
        g.drawImage(ray, x - (r.w * gain) / 2, y - h * 0.93, r.w * gain, h);
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
      m.setTransform(1, 0, 0, 1, 0, 0);
      m.clearRect(0, 0, b.width, b.height);
      m.translate(0, b.height);
      m.scale(1, -1);
      m.drawImage(a, 0, 0, a.width, a.height, 0, 0, b.width, b.height);
    };
    if (still) frame(performance.now());
    else id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [raysRef, fixed, colour, still, w, k, x0, gain]);
  const mask = `url(${artUrl(ART, "lake")})`;
  return (
    <>
      <canvas ref={sky} aria-hidden="true" className="pointer-events-none absolute" style={{ left: x0, top: 0, width: w, height: FOOT }} />
      {/* The ice's own picture says how much of the sky each part of it gives back. */}
      <div aria-hidden="true" className="pointer-events-none absolute overflow-hidden" style={{ left: LX, top: LY, width: LW, height: LH, zIndex: 2, mixBlendMode: "screen", opacity: 0.9, maskImage: mask, WebkitMaskImage: mask, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" } as CSSProperties}>
        <canvas ref={ice} className="absolute" style={{ left: x0 - LX, top: 0, width: w, height: LH }} />
      </div>
    </>
  );
}

const DUSK = "linear-gradient(#030613 0%, #071026 26%, #0c1c38 48%, #14304a 62%, #0a1626 64%, #050b16 100%)";
/** Past the picture's own edges, on a screen wider than it goes: the same dark blue at the same height. */
export function Beyond({ fit }: { fit: Fit }) {
  return <div aria-hidden="true" className="pointer-events-none absolute inset-x-0" style={{ top: fit.y, height: ART.h * fit.s, background: DUSK }} />;
}

/** The night in the picture: solid, so that the light laid over it has something to fall on; and its stars. */
export function Night({ seed, level, still }: { seed: number; /** How far the lights are up: the faint stars go out in them. */ level: number; still: boolean }) {
  const { fit } = useSceneStage();
  const stars = useMemo(() => {
    const rnd = mulberry32(seed);
    return Array.from({ length: 150 }, (_, i) => ({ x: rnd() * 100, y: Math.pow(rnd(), 1.25) * 940, r: i % 13 === 0 ? 1.7 + rnd() * 0.9 : 0.6 + rnd() * 0.8, a: 0.3 + rnd() * 0.6, d: 2.6 + rnd() * 4, o: -rnd() * 6, tw: i % 4 === 0 }));
  }, [seed]);
  const x0 = Math.max(0, fit.x0);
  const w = Math.min(ART.w, fit.x1) - x0;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute" style={{ left: 0, top: 0, width: ART.w, height: ART.h, background: DUSK }}>
      <style>{`.nl-star{animation:nl-star var(--d) ease-in-out var(--o) infinite alternate}@keyframes nl-star{from{opacity:.15}to{opacity:var(--a)}}@media (prefers-reduced-motion: reduce){.nl-star{animation:none}}`}</style>
      <div className="absolute" style={{ left: x0, top: 0, width: w, height: 1000, opacity: 1 - level * 0.35, transition: "opacity 1s ease" }}>
        {stars.map((s, i) => (
          <span key={i} className={s.tw && !still ? "nl-star" : undefined} style={{ position: "absolute", left: `${s.x}%`, top: s.y, width: (s.r * 1.5) / fit.s, height: (s.r * 1.5) / fit.s, borderRadius: "50%", background: "#f3f6ff", opacity: s.a, boxShadow: s.r > 1.6 ? "0 0 10px rgba(214,226,255,.8)" : undefined, "--a": s.a, "--d": `${s.d.toFixed(1)}s`, "--o": `${s.o.toFixed(1)}s` } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}

const CHIMNEY = ART.at.chimney;
/** Somebody has the stove on. */
export function Smoke({ still }: { still: boolean }) {
  if (still) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute" style={{ left: CHIMNEY[0], top: CHIMNEY[1] - 4, zIndex: 3 }}>
      <style>{`.nl-puff{animation:nl-puff 7s linear infinite}@keyframes nl-puff{0%{transform:translate(-50%,0) scale(.25);opacity:0}12%{opacity:.34}100%{transform:translate(calc(-50% + 46px),-150px) scale(1.7);opacity:0}}@media (prefers-reduced-motion: reduce){.nl-puff{animation:none;opacity:0}}`}</style>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span key={i} className="nl-puff" style={{ position: "absolute", width: 44, height: 44, top: -44, borderRadius: "50%", background: "radial-gradient(circle, rgba(210,222,240,.7), rgba(190,206,230,.25) 45%, transparent 70%)", animationDelay: `${-i * 1.17}s` }} />
      ))}
    </div>
  );
}
