"use client";

import { useEffect, useImperativeHandle, useRef, type Ref, type RefObject } from "react";
import { clamp } from "../_shared/scene/fit";
import { useSceneStage, type useGrab } from "../_shared/scene/stage";
import { ART } from "./art-map";
import type { Pose, Pressed } from "./roller";
import { makeDisc, makeLight, makeSkin, paintBall, ROOM, warmUp, type Disc } from "./snowball";
import { onSnow, SMALL, START } from "./snow";

/** What of the ball's picture is painted, in dots across: as many as it needs where it is, and as it can keep up with. */
const SIZES = [72, 104, 148, 208, 288] as const;
/** The side of its boxes on the page: they are scaled to it. */
const BOX = 200;

export type BallHandle = {
  pose: (p: Pose) => void;
  /** Comes or goes, in so many milliseconds. */
  show: (on: boolean, ms: number) => void;
};

/**
 * The ball in play, its shadow and what a finger takes hold of. All three are set in one go, straight on the
 * page: moved by three different clocks, the shadow would be a frame behind the ball on every quick turn.
 */
export function SnowBall({ ref, first, seed, label, grab, held, idle }: { ref: Ref<BallHandle>; /** Where it is when it comes on the page. */ first: RefObject<{ readonly pose: Pose } | null>; seed: number; label: string; grab: ReturnType<typeof useGrab>; held: boolean; idle: boolean }) {
  const { fit } = useSceneStage();
  const all = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const paint = useRef<((p: Pose) => void) | null>(null);
  const last = useRef<Pose | null>(null);
  const scale = useRef(fit.s);

  useEffect(() => {
    const g = canvas.current?.getContext("2d");
    if (!canvas.current || !g) return;
    const skin = makeSkin(seed);
    const light = makeLight();
    const discs = new Map<number, { disc: Disc; image: ImageData; dots: Uint32Array }>();
    let most = SIZES.length - 1;
    let slow = 0;
    const box = canvas.current;
    const sized = (n: number) => {
      let d = discs.get(n);
      if (!d) {
        const image = g.createImageData(n, n);
        discs.set(n, (d = { disc: makeDisc(n), image, dots: new Uint32Array(image.data.buffer) }));
      }
      return d;
    };
    paint.current = (p) => {
      const need = p.r * 2 * ROOM * scale.current * Math.min(3, window.devicePixelRatio || 1) * 0.55;
      let i = SIZES.findIndex((n) => n >= need);
      i = Math.min(i < 0 ? SIZES.length - 1 : i, most);
      const n = SIZES[i];
      const d = sized(n);
      const t0 = performance.now();
      paintBall(d.dots, d.disc, skin, light, p.turn, clamp(1 - (p.gy - p.y - p.r) / (p.r * 0.5), 0, 1), clamp((1 - p.size) * 1.25, 0, 1));
      if (box.width !== n) box.width = box.height = n;
      g.putImageData(d.image, 0, 0);
      // a phone that cannot paint this many in time is given fewer
      slow += (performance.now() - t0 - slow) * 0.12;
      if (slow > 7.5 && most > 2 && i === most) {
        most--;
        slow = 0;
      }
    };
    if (last.current) paint.current(last.current);
    // the painting, and every size it will grow through, is made ready before a finger is on it
    const ahead = SIZES.map((n, i) =>
      window.setTimeout(() => {
        if (!i) warmUp(skin, light);
        sized(n);
      }, 40 + i * 70),
    );
    return () => {
      ahead.forEach((id) => window.clearTimeout(id));
      paint.current = null;
    };
  }, [seed]);

  const put = useRef((p: Pose) => {
    last.current = p;
    const { x, y, r, gx, gy } = p;
    if (canvas.current) canvas.current.style.transform = `translate(${x - r * ROOM}px, ${y - r * ROOM}px) scale(${(r * 2 * ROOM) / BOX})`;
    if (shade.current) {
      shade.current.style.transform = `translate(${gx}px, ${gy}px) scale(${r / 100})`;
      // paler the higher it is held
      shade.current.style.opacity = clamp(1.25 - (gy - y) / Math.max(1, r * 3.4), 0, 1).toFixed(3);
    }
    // the ball has no edges a finger can feel: what can be taken hold of is a good deal bigger than a small one
    if (button.current) button.current.style.transform = `translate(${x - BOX / 2}px, ${y - BOX / 2}px) scale(${Math.max(0.95, (r * 2.2) / BOX)})`;
    paint.current?.(p);
  });
  useEffect(() => {
    scale.current = fit.s;
    const p = last.current ?? first.current?.pose;
    if (p) put.current(p);
  }, [fit.s, first]);
  useImperativeHandle(
    ref,
    () => ({
      pose: (p) => put.current(p),
      show: (on, ms) => {
        if (!all.current) return;
        all.current.style.transition = ms ? `opacity ${ms}ms ease` : "none";
        all.current.style.opacity = on ? "1" : "0";
      },
    }),
    [],
  );

  // where the first one lies, until the page has woken up
  const at = onSnow(0, START.x, START.y, SMALL);
  return (
    <div ref={all} className="absolute inset-0">
      <div ref={shade} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-0 w-0" style={{ transformOrigin: "0 0", transform: `translate(${START.x}px, ${START.y}px) scale(${at.r / 100})` }}>
        <span className="absolute" style={{ left: -290, top: -14, width: 330, height: 74, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(66,64,98,.42), rgba(66,64,98,.2) 55%, transparent)", transform: "rotate(-9deg)" }} />
        <span className="absolute" style={{ left: -78, top: -22, width: 156, height: 44, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(40,38,70,.72), rgba(40,38,70,.36) 60%, transparent)" }} />
      </div>
      <canvas ref={canvas} aria-hidden="true" width={SIZES[0]} height={SIZES[0]} className="pointer-events-none absolute top-0 left-0" style={{ width: BOX, height: BOX, transformOrigin: "0 0", willChange: "transform" }} />
      <button ref={button} type="button" aria-label={label} disabled={idle} className={`absolute top-0 left-0 rounded-full outline-none focus-visible:ring-[6px] focus-visible:ring-[rgba(120,150,240,.7)] ${held ? "cursor-grabbing" : "cursor-grab"}`} style={{ width: BOX, height: BOX, touchAction: "none" }} {...grab} data-testid="snowball" />
    </div>
  );
}

export type TrackHandle = {
  press: (a: Pressed, b: Pressed) => void;
  /** It is still snowing: what has been pressed so far fills up again. */
  fill: () => void;
  clear: () => void;
};
const TOP = 1060;
const TK = 0.5;
const FILLS = 2400;

/** What the balls have pressed into the snow: one shape however often it is gone over, its far wall in the shade and its near one lit. */
export function Tracks({ ref }: { ref: Ref<TrackHandle> }) {
  const { fit } = useSceneStage();
  const canvas = useRef<HTMLCanvasElement>(null);
  const work = useRef<TrackHandle | null>(null);
  const x0 = Math.max(0, Math.floor(fit.x0));
  const w = Math.max(1, Math.min(ART.w, Math.ceil(fit.x1)) - x0);
  useEffect(() => {
    const view = canvas.current;
    const g = view?.getContext("2d");
    if (!view || !g) return;
    const sheet = () => {
      const c = document.createElement("canvas");
      c.width = view.width;
      c.height = view.height;
      return c;
    };
    // what is pressed down now, what was before and is snowing over, and a sheet to work on
    let now = sheet();
    let old = sheet();
    const spare = sheet();
    const s = spare.getContext("2d")!;
    let any = false;
    let from = 0;
    let id = 0;
    /** One tone of the hollow: the shape, or only the rim of it that `rim` leaves over when it is moved. */
    const tone = (shape: HTMLCanvasElement, color: string, alpha: number, rim = 0, out = false) => {
      s.globalCompositeOperation = "source-over";
      s.clearRect(0, 0, spare.width, spare.height);
      s.drawImage(shape, 0, out ? rim * TK : 0);
      if (rim) {
        s.globalCompositeOperation = "destination-out";
        s.drawImage(shape, 0, out ? 0 : rim * TK);
      }
      s.globalCompositeOperation = "source-in";
      s.fillStyle = color;
      s.fillRect(0, 0, spare.width, spare.height);
      g.globalAlpha = alpha;
      g.drawImage(spare, 0, 0);
    };
    const hollow = (shape: HTMLCanvasElement, a: number) => {
      tone(shape, "#6a6a92", 0.17 * a);
      tone(shape, "#4c4a72", 0.2 * a, 9);
      tone(shape, "#fff8ee", 0.2 * a, -7);
      tone(shape, "#fffaf2", 0.22 * a, 5, true);
    };
    const paint = () => {
      id = 0;
      g.globalAlpha = 1;
      g.clearRect(0, 0, view.width, view.height);
      if (from) {
        const t = (performance.now() - from) / FILLS;
        if (t >= 1) from = 0;
        else {
          hollow(old, 1 - t);
          id = requestAnimationFrame(paint);
        }
      }
      if (any) hollow(now, 1);
    };
    work.current = {
      press: (a, b) => {
        const m = now.getContext("2d")!;
        m.fillStyle = "#000";
        // close enough together that no quick finger leaves a row of dots
        const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, (b.y - a.y) * 2.6) / (b.r * 0.09)));
        m.beginPath();
        for (let i = 1; i <= n; i++) {
          const t = i / n;
          const x = (a.x + (b.x - a.x) * t - x0) * TK;
          const y = (a.y + (b.y - a.y) * t - TOP) * TK;
          const r = (a.r + (b.r - a.r) * t) * TK;
          m.moveTo(x + r * 0.46, y);
          m.ellipse(x, y, r * 0.46, r * 0.15, 0, 0, Math.PI * 2);
        }
        m.fill();
        any = true;
        if (!id) paint();
      },
      fill: () => {
        if (!any) return;
        [now, old] = [old, now];
        now.getContext("2d")!.clearRect(0, 0, now.width, now.height);
        any = false;
        from = performance.now();
        if (!id) paint();
      },
      clear: () => {
        now.getContext("2d")!.clearRect(0, 0, now.width, now.height);
        any = false;
        from = 0;
        if (!id) paint();
      },
    };
    return () => {
      cancelAnimationFrame(id);
      work.current = null;
    };
  }, [x0, w]);
  useImperativeHandle(ref, () => ({ press: (a, b) => work.current?.press(a, b), fill: () => work.current?.fill(), clear: () => work.current?.clear() }), []);
  return <canvas ref={canvas} aria-hidden="true" width={Math.round(w * TK)} height={Math.round((ART.h - TOP) * TK)} className="pointer-events-none absolute" style={{ left: x0, top: TOP, width: w, height: ART.h - TOP, filter: "blur(3px)" }} />;
}
