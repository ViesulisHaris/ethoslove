"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { clamp } from "../_shared/scene/fit";
import { useGrab, type P2, type Stage } from "../_shared/scene/stage";
import { homeOf, knob, sizeOf, type Cutting } from "./jig";

/** The picture the puzzle is cut from, or none: then their name is written where it would be. */
export type Picture = { readonly img: HTMLImageElement | null; readonly ready: boolean };

export function usePicture(url: string | undefined): Picture {
  const [picture, setPicture] = useState<Picture>({ img: null, ready: !url });
  useEffect(() => {
    if (!url) return;
    let alive = true;
    const img = new Image();
    img.src = url;
    const done = (ok: boolean) => {
      if (alive) setPicture({ img: ok ? img : null, ready: true });
    };
    img.decode().then(
      () => done(true),
      () => done(img.naturalWidth > 0),
    );
    return () => {
      alive = false;
    };
  }, [url]);
  return picture;
}

const K = 1.6; // canvas pixels to one of the scene's: sharp on a phone
const PAD = 12;

/** One piece: the shadow it lies in, its cardboard edge, the picture on it, and the light along its cut. */
function paint(canvas: HTMLCanvasElement, c: Cutting, id: number, d: string, img: HTMLImageElement | null, name: string) {
  const g = canvas.getContext("2d");
  if (!g) return;
  const { w, h } = sizeOf(c);
  const pad = knob(c) + PAD;
  const ox = pad - (id % c.cols) * w;
  const oy = pad - Math.floor(id / c.cols) * h;
  const shape = new Path2D(d);
  const at = (dx = 0, dy = 0) => g.setTransform(K, 0, 0, K, (ox + dx) * K, (oy + dy) * K);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, canvas.width, canvas.height);
  // the thickness of the board, seen a little from above and lit from the top left
  at(1.6, 2.4);
  g.fillStyle = "#5d4b38";
  g.fill(shape);
  at();
  g.save();
  g.clip(shape);
  if (img) {
    const s = Math.max(c.w / img.naturalWidth, c.h / img.naturalHeight);
    const iw = img.naturalWidth * s;
    const ih = img.naturalHeight * s;
    g.imageSmoothingQuality = "high";
    g.drawImage(img, (c.w - iw) / 2, (c.h - ih) / 2, iw, ih);
  } else {
    const wash = g.createLinearGradient(0, 0, c.w, c.h);
    wash.addColorStop(0, "#e9c9a4");
    wash.addColorStop(1, "#c5705a");
    g.fillStyle = wash;
    g.fillRect(0, 0, c.w, c.h);
    g.fillStyle = "rgba(70,24,16,.86)";
    g.font = `600 ${Math.min(150, (c.w * 1.7) / Math.max(3, name.length))}px ${getComputedStyle(canvas).fontFamily}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    // In the row under the piece that is missing, where all of it can be read.
    g.fillText(name, c.w / 2, (c.h * (Math.floor(c.last / c.cols) + 1.55)) / c.rows);
  }
  // one warm lamp in the room, and it is on this as well
  g.globalCompositeOperation = "multiply";
  g.fillStyle = "#f4dfc4";
  g.fillRect(-PAD, -PAD, c.w + 2 * PAD, c.h + 2 * PAD);
  g.globalCompositeOperation = "source-over";
  g.lineWidth = 2.4;
  at(1.1, 1.3);
  g.strokeStyle = "rgba(255,246,228,.5)";
  g.stroke(shape);
  at(-1.1, -1.3);
  g.strokeStyle = "rgba(30,14,6,.5)";
  g.stroke(shape);
  g.restore();
}

export type PieceProps = {
  readonly c: Cutting;
  readonly id: number;
  readonly d: string;
  readonly picture: Picture;
  readonly name: string;
  readonly stage: Stage;
  /** Where it lies before it is in its place, and how it is turned there (degrees). */
  readonly from: P2 & { readonly turn: number };
  readonly home: boolean;
  /** It can be taken hold of. */
  readonly can: boolean;
  /** Where in the pile it is while it lies about. */
  readonly z: number;
  readonly quick: boolean;
  readonly label: string;
  readonly testid: string;
  readonly onTake: () => void;
  readonly onHome: () => void;
  /** Counts up when it should go to its place by itself. */
  readonly call: number;
};

/** How near its place a piece has to be let go of to go in. */
const NEAR = 82;

export function Piece({ c, id, d, picture, name, stage, from, home, can, z, quick, label, testid, onTake, onHome, call }: PieceProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { w, h } = sizeOf(c);
  const pad = knob(c) + PAD;
  const W = Math.round((w + 2 * pad) * K);
  const H = Math.round((h + 2 * pad) * K);
  const place = homeOf(c, id);
  const x = useMotionValue(home ? place.x : from.x);
  const y = useMotionValue(home ? place.y : from.y);
  const turn = useMotionValue(home ? 0 : from.turn);
  const up = useMotionValue(0);
  const scale = useTransform(up, (v) => 1 + v * 0.07);
  const shade = useTransform(up, (v) => `translate(${(5 + v * 13).toFixed(1)}px, ${(7 + v * 22).toFixed(1)}px)`);
  const [held, setHeld] = useState(false);
  const base = useRef<P2 | null>(null);
  const going = useRef(false);
  const { img, ready } = picture;

  useLayoutEffect(() => {
    const on = canvas.current;
    if (!on || !ready) return;
    paint(on, c, id, d, img, name);
    if (img) return;
    // Their name is written in the gift's own letters, and those may still be on their way.
    let alive = true;
    document.fonts?.load(`600 80px ${getComputedStyle(on).fontFamily}`, name).then(
      () => alive && paint(on, c, id, d, img, name),
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [c, id, d, img, ready, name]);

  const goHome = (seconds: number) => {
    if (going.current) return;
    going.current = true;
    const o = { duration: quick ? 0.01 : seconds, ease: [0.3, 0, 0.25, 1] as const };
    setHeld(true);
    animate(up, seconds > 0.3 ? [up.get(), 1, 0] : 0, o);
    animate(turn, 0, o);
    animate(x, place.x, o);
    animate(y, place.y, o).then(() => {
      going.current = false;
      setHeld(false);
      onHome();
    });
  };
  const called = useRef(call);
  const go = useRef(goHome);
  useEffect(() => {
    go.current = goHome;
  });
  useEffect(() => {
    if (call === called.current) return;
    called.current = call;
    go.current(0.62);
  }, [call]);

  const grab = useGrab(stage, {
    start: () => {
      if (!can || going.current) return false;
      base.current = null;
    },
    move: (g) => {
      if (going.current) return;
      if (!base.current) {
        base.current = { x: x.get(), y: y.get() };
        setHeld(true);
        animate(up, 1, { duration: 0.16 });
        animate(turn, 0, { duration: 0.35 });
        onTake();
      }
      x.set(clamp(base.current.x + g.dx, stage.fit.x0 + 70, stage.fit.x1 - 70));
      y.set(clamp(base.current.y + g.dy, 70, 1530));
    },
    end: () => {
      if (going.current || !base.current) return;
      base.current = null;
      if (Math.hypot(x.get() - place.x, y.get() - place.y) < NEAR) return goHome(0.14);
      setHeld(false);
      animate(up, 0, { duration: 0.16 });
    },
    tap: () => {
      if (!can || going.current) return;
      onTake();
      goHome(0.62);
    },
  });

  return (
    <motion.div className="absolute top-0 left-0" style={{ x, y, zIndex: held ? 8 : home ? 1 : z }} data-home={home} data-testid={testid}>
      <motion.div className="pointer-events-none absolute" style={{ left: -w / 2 - pad, top: -h / 2 - pad, width: w + 2 * pad, height: h + 2 * pad, rotate: turn, scale }}>
        <motion.svg aria-hidden="true" viewBox={`${(id % c.cols) * w - pad} ${Math.floor(id / c.cols) * h - pad} ${w + 2 * pad} ${h + 2 * pad}`} className="absolute inset-0 h-full w-full overflow-visible" style={{ transform: shade, filter: "blur(5px)", opacity: home && !held ? 0 : 0.5, transition: "opacity .16s linear" }}>
          <path d={d} fill="#0a0402" />
        </motion.svg>
        <canvas ref={canvas} width={W} height={H} className="absolute inset-0 h-full w-full" style={{ fontFamily: "var(--gift-font-hand)" }} />
      </motion.div>
      {can ? <button type="button" aria-label={label} className="absolute cursor-grab rounded-[26px] outline-none focus-visible:ring-[7px] focus-visible:ring-[rgba(255,226,160,.9)] active:cursor-grabbing" style={{ left: -w / 2 - 6, top: -h / 2 - 6, width: w + 12, height: h + 12, touchAction: "none" }} {...grab} data-testid={`${testid}-hold`} /> : null}
    </motion.div>
  );
}
