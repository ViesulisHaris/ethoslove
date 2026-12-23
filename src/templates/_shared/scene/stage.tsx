"use client";
/* eslint-disable @next/next/no-img-element */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react";
import { rectToQuadCss, type Quad } from "../../heart-popup/homography";
import { useContainerSize } from "../hooks/use-container-size";
import { fitScene, type Fit, type Focus } from "./fit";

/** What scripts/art/ten/pack.mjs writes about a gift's pictures. All lengths are the picture's own pixels. */
export type SceneArt = {
  readonly slug: string;
  readonly w: number;
  readonly h: number;
  /** Whole pictures. Each has a phone's copy, only its middle: where that begins and how wide it is. */
  readonly plates: readonly string[];
  readonly middle: { readonly x: number; readonly w: number };
  /** Things cut out: left, top, width, height. */
  readonly cuts: Readonly<Record<string, readonly [number, number, number, number]>>;
  /** Places in the scene, as its render gave them: a point, or a list of points. */
  readonly at: Readonly<Record<string, readonly number[] | readonly (readonly number[])[]>>;
};

export type P2 = { readonly x: number; readonly y: number };

export const artUrl = (art: SceneArt, name: string) => `/art/${art.slug}/${name}.webp`;
/** A place in the scene by name. */
export function placeOf(art: SceneArt, name: string): P2 {
  const p = art.at[name] as readonly number[];
  return { x: p[0], y: p[1] };
}
export function cornersOf(art: SceneArt, name: string): P2[] {
  return (art.at[name] as readonly (readonly number[])[]).map(([x, y]) => ({ x, y }));
}

/** Every picture a gift opens on, for the loading screen: the phone's copies on a phone. */
export function artUrls(art: SceneArt, phone = isPhoneShape()): string[] {
  return [...art.plates.map((p) => artUrl(art, phone ? `${p}-m` : p)), ...Object.keys(art.cuts).map((c) => artUrl(art, c))];
}
/** The same shape test the stage makes, before there is a stage: is the screen narrow enough for the pictures' middles? */
function isPhoneShape(): boolean {
  return typeof window === "undefined" || window.innerWidth / Math.max(1, window.innerHeight) < 0.66;
}

export type Stage = {
  readonly art: SceneArt;
  readonly fit: Fit;
  readonly ready: boolean;
  /** Only the middle of the picture shows: the phone's copies do. */
  readonly phone: boolean;
  /** Given to the scene's own box, to know where on the screen it is. */
  readonly attach: (el: HTMLDivElement | null) => void;
  /** A place on the screen, as a place in the picture. */
  readonly toFrame: (clientX: number, clientY: number) => P2;
};

export function useStage(root: RefObject<HTMLElement | null>, art: SceneArt, focus: Focus): Stage {
  const size = useContainerSize(root);
  const box = useRef<HTMLDivElement | null>(null);
  const attach = useCallback((el: HTMLDivElement | null) => {
    box.current = el;
  }, []);
  const { x, y, w, h } = focus;
  const fit = useMemo(() => fitScene(size.width || 390, size.height || 844, art, { x, y, w, h }), [size.width, size.height, art, x, y, w, h]);
  const toFrame = useCallback(
    (clientX: number, clientY: number) => {
      const r = box.current?.getBoundingClientRect();
      if (!r || !r.width) return { x: 0, y: 0 };
      return { x: ((clientX - r.left) / r.width) * art.w, y: ((clientY - r.top) / r.height) * art.h };
    },
    [art],
  );
  const phone = fit.x0 >= art.middle.x && fit.x1 <= art.middle.x + art.middle.w;
  return useMemo(() => ({ art, fit, ready: size.ready, phone, attach, toFrame }), [art, fit, size.ready, phone, attach, toFrame]);
}

const StageContext = createContext<Stage | null>(null);
export function useSceneStage(): Stage {
  const stage = useContext(StageContext);
  if (!stage) throw new Error("outside a Scene");
  return stage;
}

/**
 * Keeps every picture of the gift decoded and alive, so nothing that comes later in it has to be
 * waited for, and says when the first ones are there. A picture that fails never holds the gift up.
 */
export function useArt(art: SceneArt, phone: boolean, first: readonly string[]): boolean {
  const [ready, setReady] = useState(false);
  const keep = useRef<HTMLImageElement[]>([]);
  const lead = first.join("|");
  useEffect(() => {
    let alive = true;
    const load = (name: string) => {
      const img = new Image();
      img.decoding = "async";
      img.src = artUrl(art, art.plates.includes(name) && phone ? `${name}-m` : name);
      return img;
    };
    const names = lead.split("|");
    const now = names.map(load);
    keep.current = now;
    const done = () => {
      if (!alive) return;
      alive = false;
      setReady(true);
      const rest = [...art.plates, ...Object.keys(art.cuts)].filter((n) => !names.includes(n)).map(load);
      keep.current = [...now, ...rest];
      rest.forEach((img) => img.decode?.().catch(() => undefined));
    };
    Promise.all(now.map((img) => img.decode().catch(() => undefined))).then(done);
    const fallback = window.setTimeout(done, 3000);
    return () => {
      alive = false;
      window.clearTimeout(fallback);
    };
  }, [art, phone, lead]);
  return ready;
}

/** A whole picture and how much of it shows. The first is the ground: always there. */
export type PlateState = { readonly name: string; readonly show: number; /** Seconds it takes to come or go. */ readonly fade?: number; readonly blend?: CSSProperties["mixBlendMode"] };

/** One whole picture, on the stage: its middle on a phone. */
export function Plate({ name, show = 1, fade = 1, blend, style }: { name: string; show?: number; fade?: number; blend?: CSSProperties["mixBlendMode"]; style?: CSSProperties }) {
  const { art, phone } = useSceneStage();
  const box = phone ? { left: art.middle.x, width: art.middle.w } : { left: 0, width: art.w };
  return (
    <img
      src={artUrl(art, phone ? `${name}-m` : name)}
      alt=""
      aria-hidden="true"
      draggable={false}
      className="pointer-events-none absolute top-0 max-w-none select-none"
      style={{ ...box, height: art.h, opacity: show, transition: fade ? `opacity ${fade}s ease` : undefined, mixBlendMode: blend, ...style }}
      data-plate={name}
    />
  );
}

/** One thing, cut out, where it was in the scene. */
export function Cut({ name, className, style, show = 1, fade = 0 }: { name: string; className?: string; style?: CSSProperties; show?: number; fade?: number }) {
  const { art } = useSceneStage();
  const [left, top, width, height] = art.cuts[name];
  return (
    <img
      src={artUrl(art, name)}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`pointer-events-none absolute max-w-none select-none ${className ?? ""}`}
      style={{ left, top, width, height, opacity: show, transition: fade ? `opacity ${fade}s ease` : undefined, ...style }}
      data-cut={name}
    />
  );
}

/** A flat box of `w` × `h` laid on four corners of the scene (from the top left, round with the clock), as it lies there. */
export function OnQuad({ corners, w, h, children, className, style }: { corners: readonly P2[]; w: number; h: number; children: ReactNode; className?: string; style?: CSSProperties }) {
  const quad = corners.map((p) => [p.x, p.y] as const) as unknown as Quad;
  return (
    <div className={`absolute top-0 left-0 ${className ?? ""}`} style={{ width: w, height: h, transformOrigin: "0 0", transform: rectToQuadCss(w, h, quad), ...style }}>
      {children}
    </div>
  );
}

/**
 * A frame that never scrolls. With `overflow: hidden` a browser still scrolls what is inside when a
 * control in it gets the keyboard's focus, and the whole picture sits too high from then on. Clipped,
 * it cannot; a browser too old for that is put back at once.
 */
export const FRAME = "absolute inset-0 overflow-hidden supports-[overflow:clip]:overflow-clip";
export const putBack = (e: { currentTarget: HTMLElement }) => e.currentTarget.scrollTo(0, 0);

/**
 * The scene on the screen. Its children are laid in the picture's own pixels. Where the screen is
 * wider (or taller) than the picture can go, the room is carried on past its edges by the same
 * picture, much bigger and out of focus, and the picture's own edge melts into it.
 */
export function Scene({ stage, plates, shown = true, children, lean = 1 }: { stage: Stage; plates: readonly PlateState[]; /** Whether there is anything to see yet. */ shown?: boolean; children?: ReactNode; /** A slow step nearer, 1 for none. */ lean?: number }) {
  const { art, fit, attach, ready } = stage;
  const gap = fit.sides || fit.ends;
  const mask = fit.sides ? "linear-gradient(to right, transparent 0, #000 9%, #000 91%, transparent 100%)" : fit.ends ? "linear-gradient(to bottom, transparent 0, #000 7%, #000 93%, transparent 100%)" : undefined;
  return (
    <StageContext.Provider value={stage}>
      <div className={FRAME} onScroll={putBack} style={{ opacity: shown && ready ? 1 : 0, transition: "opacity .7s ease" }}>
        {gap ? (
          <div aria-hidden="true" className="pointer-events-none absolute inset-[-8%]" style={{ filter: "blur(30px) brightness(.82)" }}>
            {plates.map((p) => (
              <img key={p.name} src={artUrl(art, p.name)} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ opacity: p.show, transition: p.fade ? `opacity ${p.fade}s ease` : undefined, mixBlendMode: p.blend }} />
            ))}
          </div>
        ) : null}
        <div className="absolute inset-0" style={{ transform: lean === 1 ? undefined : `scale(${lean})`, transition: "transform 1.6s cubic-bezier(.3,0,.2,1)" }}>
          <div className="absolute" style={{ left: fit.x, top: fit.y, width: art.w * fit.s, height: art.h * fit.s, maskImage: mask, WebkitMaskImage: mask }}>
            <div ref={attach} className="absolute top-0 left-0" style={{ width: art.w, height: art.h, transformOrigin: "0 0", transform: `scale(${fit.s})` }}>
              {plates.map((p) => (
                <Plate key={p.name} {...p} />
              ))}
              {children}
            </div>
          </div>
        </div>
      </div>
    </StageContext.Provider>
  );
}

export type Grab = {
  /** Where the finger is, and how far it has come since it went down, in the picture's pixels. */
  readonly x: number;
  readonly y: number;
  readonly dx: number;
  readonly dy: number;
  /** Since the last word of it. */
  readonly sx: number;
  readonly sy: number;
  /** How fast it is going, in pixels of the picture a second. */
  readonly vx: number;
  readonly vy: number;
};

type GrabHandlers = {
  /** The finger has gone down. Return false to let it be. */
  start?: (g: Grab) => boolean | void;
  move?: (g: Grab) => void;
  /** The finger has gone up again after a drag. */
  end?: (g: Grab) => void;
  /** It never moved: a tap, or a key. */
  tap?: () => void;
};

/**
 * One thing that can be taken hold of. Spread the result on a button: a drag calls start, move and
 * end; a tap, a click from a screen reader or the Enter key calls tap, so whatever a finger can do by
 * dragging can be done without it.
 */
export function useGrab(stage: Stage, handlers: GrabHandlers) {
  const live = useRef(handlers);
  useEffect(() => {
    live.current = handlers;
  });
  const held = useRef<{ id: number; x0: number; y0: number; x: number; y: number; t: number; vx: number; vy: number; cx: number; cy: number; moved: boolean } | null>(null);
  const swallow = useRef(false);
  const { toFrame } = stage;
  return useMemo(() => {
    const word = (e: ReactPointerEvent): Grab | null => {
      const h = held.current;
      if (!h || h.id !== e.pointerId) return null;
      const p = toFrame(e.clientX, e.clientY);
      const now = performance.now();
      const dt = Math.max(1, now - h.t) / 1000;
      const sx = p.x - h.x;
      const sy = p.y - h.y;
      const k = Math.min(1, dt / 0.05);
      h.vx += (sx / dt - h.vx) * k;
      h.vy += (sy / dt - h.vy) * k;
      h.x = p.x;
      h.y = p.y;
      h.t = now;
      return { x: p.x, y: p.y, dx: p.x - h.x0, dy: p.y - h.y0, sx, sy, vx: h.vx, vy: h.vy };
    };
    const up = (e: ReactPointerEvent) => {
      const h = held.current;
      const g = word(e);
      if (!h || !g) return;
      held.current = null;
      if (!h.moved) return; // the click that follows is the tap
      swallow.current = true;
      window.setTimeout(() => (swallow.current = false), 60);
      live.current.end?.(g);
    };
    return {
      onPointerDown: (e: ReactPointerEvent) => {
        // a second finger is not listened to; a first one always is: the last one may have gone up
        // after its button had left the screen, and nobody heard it
        if ((held.current && !e.isPrimary) || (e.pointerType === "mouse" && e.button !== 0)) return;
        const p = toFrame(e.clientX, e.clientY);
        const g: Grab = { x: p.x, y: p.y, dx: 0, dy: 0, sx: 0, sy: 0, vx: 0, vy: 0 };
        if (live.current.start?.(g) === false) return;
        held.current = { id: e.pointerId, x0: p.x, y0: p.y, x: p.x, y: p.y, t: performance.now(), vx: 0, vy: 0, cx: e.clientX, cy: e.clientY, moved: false };
        try {
          e.currentTarget.setPointerCapture?.(e.pointerId);
        } catch {
          // a pointer that has already gone: the click still comes
        }
      },
      onPointerMove: (e: ReactPointerEvent) => {
        const h = held.current;
        if (!h || h.id !== e.pointerId) return;
        if (!h.moved && Math.hypot(e.clientX - h.cx, e.clientY - h.cy) < 5) return;
        h.moved = true;
        const g = word(e);
        if (g) live.current.move?.(g);
      },
      onPointerUp: up,
      onPointerCancel: up,
      onClick: () => {
        if (swallow.current) {
          swallow.current = false;
          return;
        }
        live.current.tap?.();
      },
    };
  }, [toFrame]);
}

/** Runs a number from one value to another, one at a time, and stops when the gift goes. */
export function useTween() {
  const id = useRef<number | null>(null);
  const stop = useCallback(() => {
    if (id.current !== null) cancelAnimationFrame(id.current);
    id.current = null;
  }, []);
  useEffect(() => stop, [stop]);
  const run = useCallback(
    (ms: number, on: (t: number) => void, done?: () => void) => {
      stop();
      const t0 = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - t0) / Math.max(1, ms)));
        on(t);
        if (t < 1) id.current = requestAnimationFrame(tick);
        else {
          id.current = null;
          done?.();
        }
      };
      id.current = requestAnimationFrame(tick);
    },
    [stop],
  );
  return useMemo(() => ({ run, stop }), [run, stop]);
}
