"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { TemplateProps } from "../types";
import { useGiftAudio } from "../_shared/hooks/use-gift-audio";
import { useContainerSize } from "../_shared/hooks/use-container-size";
import { SoundToggle } from "../_shared/SoundToggle";
import { COVER_VARS } from "../_shared/cover-kit";
import { NightPage, type NightTheme, type PhotoSlot } from "../_shared/night/NightPage";
import { useTimers } from "../_shared/night/use-timers";
import { fieldsSchema, type RoseDomeFields } from "./schema";
import { FRAME, src } from "./art-map";
import { CANDLE_HIT, DOME_HIT, GONE, LIFT, ROSE_ART, FLAME, RELEASE_AT, ROSE_HIT, dragTo, framePair, liftEase, petalsFor, type Box, type Petal } from "./scene";

const S = {
  en: {
    light: "light the candle",
    lift: "lift the glass",
    touch: "touch the rose",
    read: "read the letter",
    back: "back to the rose",
    line: "still choosing you",
    for: "for {name}",
    from: "a letter from {name}",
    photos: "by candlelight",
  },
  es: {
    light: "enciende la vela",
    lift: "levanta el cristal",
    touch: "toca la rosa",
    read: "leer la carta",
    back: "volver a la rosa",
    line: "te sigo eligiendo",
    for: "para {name}",
    from: "una carta de {name}",
    photos: "a la luz de la vela",
  },
};

const LAST = LIFT.length - 1;

/** Warm off-white, the colour the candle makes of paper. */
const CANDLE_INK = "#F5E6CF";
const ROOM = "#120C08";
/** The picture's height on this screen: the full width of a phone, or the full height of anything wider. */
const PIC_H = `min(100cqh, calc(100cqw * ${FRAME.h} / ${FRAME.w}))`;

type Phase = "dark" | "lighting" | "glass" | "lifting" | "rose" | "falling" | "done";

const box = (b: Box): CSSProperties => ({ left: b[0], top: b[1], width: b[2], height: b[3] });

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<RoseDomeFields>) {
  const reduce = !!useReducedMotion();
  const s = S[data.locale] ?? S.en;
  const preview = mode === "preview";
  const audio = useGiftAudio(data.music, !preview);
  const fields = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    return parsed.success ? parsed.data : fieldsSchema.parse({});
  }, [data.fields]);
  const line = fields.line.trim() || s.line;
  const petals = useMemo(() => petalsFor(`${data.senderName}|${data.recipientName}`), [data.senderName, data.recipientName]);

  const [phase, setPhase] = useState<Phase>(preview ? "done" : "dark");
  const [lift, setLiftState] = useState(preview ? 1 : 0);
  const [letter, setLetter] = useState(false);
  /** Back from the letter, or the editor's still: the petals are already down and the words already up. */
  const [settled, setSettled] = useState(preview);
  const [canRead, setCanRead] = useState(preview);
  const [decoded, setDecoded] = useState(false);
  const [run, setRun] = useState(0);
  const liftRef = useRef(preview ? 1 : 0);
  const anim = useRef<number | null>(null);
  const drag = useRef<{ id: number; y0: number; from: number; moved: boolean } | null>(null);
  const swallowClick = useRef(false);
  const keep = useRef<HTMLImageElement[]>([]);
  const { after, clear } = useTimers();

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const root = useContainerSize(rootRef);
  const stage = useContainerSize(stageRef);
  const scale = stage.width / FRAME.w;
  const gapTop = root.ready && stage.ready && root.height - stage.height > 2;
  const gapSides = root.ready && stage.ready && root.width - stage.width > 2;

  // Every photograph decoded up front and kept alive, so scrubbing never waits on one. The room shows once the dark one has decoded.
  useEffect(() => {
    let alive = true;
    const imgs = ROSE_ART.map((url) => {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      return img;
    });
    keep.current = imgs;
    const first = imgs[0].decode();
    first.catch(() => undefined).then(() => alive && setDecoded(true));
    imgs.slice(1).forEach((img) => img.decode?.().catch(() => undefined));
    const fallback = window.setTimeout(() => alive && setDecoded(true), 2500);
    return () => {
      alive = false;
      window.clearTimeout(fallback);
    };
  }, []);

  const stop = useCallback(() => {
    if (anim.current !== null) cancelAnimationFrame(anim.current);
    anim.current = null;
  }, []);
  useEffect(() => stop, [stop]);
  const setLift = (v: number) => {
    liftRef.current = v;
    setLiftState(v);
  };
  const tween = (to: number, ms: number, curve: (t: number) => number, done?: () => void) => {
    stop();
    const from = liftRef.current;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / Math.max(1, ms));
      setLift(from + (to - from) * curve(t));
      if (t < 1) anim.current = requestAnimationFrame(tick);
      else {
        anim.current = null;
        done?.();
      }
    };
    anim.current = requestAnimationFrame(tick);
  };

  const lightCandle = () => {
    if (phase !== "dark" || !decoded) return;
    setPhase("lighting");
    void audio.start();
    onEvent?.({ type: "started" });
    after(reduce ? 650 : 1450, () => setPhase("glass"));
  };

  const glassOff = () => {
    setLift(1);
    setPhase("rose");
    onEvent?.({ type: "progress", pct: 35 });
  };
  const liftAll = () => {
    if (phase !== "glass") return;
    setPhase("lifting");
    if (reduce) {
      setLift(1);
      after(900, glassOff);
      return;
    }
    const left = 1 - liftRef.current;
    tween(1, 1800 * Math.max(0.35, left), left > 0.9 ? liftEase : (t) => 1 - (1 - t) ** 2, glassOff);
  };

  const onDomeDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (phase !== "glass" || reduce) return;
    stop();
    drag.current = { id: e.pointerId, y0: e.clientY, from: liftRef.current, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onDomeMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved && Math.abs(e.clientY - d.y0) < 6) return;
    d.moved = true;
    setLift(dragTo(d.from, d.y0, e.clientY, stage.height || root.height));
  };
  const onDomeUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) return; // a tap: the click that follows lifts it
    swallowClick.current = true;
    const at = liftRef.current;
    if (at > RELEASE_AT) {
      setPhase("lifting");
      tween(1, 900 * (1 - at) + 350, (t) => 1 - (1 - t) ** 2, glassOff);
    } else {
      tween(0, 650 * at + 200, (t) => 1 - (1 - t) ** 3);
    }
  };
  const onDomeClick = () => {
    if (swallowClick.current) {
      swallowClick.current = false;
      return;
    }
    liftAll();
  };

  const touchRose = () => {
    if (phase !== "rose") return;
    setPhase("falling");
    onEvent?.({ type: "progress", pct: 55 });
    after(reduce ? 1400 : 4300, () => {
      setPhase("done");
      setCanRead(true);
    });
  };

  // Enter or Space with nothing in particular focused does the next thing, the way a tap would.
  const next = useRef<() => void>(() => undefined);
  useEffect(() => {
    next.current = phase === "dark" ? lightCandle : phase === "glass" ? liftAll : phase === "rose" ? touchRose : () => undefined;
  });
  useEffect(() => {
    if (preview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const t = e.target as HTMLElement | null;
      if (t && t !== document.body && t !== rootRef.current) return;
      if (letter) return;
      e.preventDefault();
      next.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview, letter]);

  const openLetter = () => {
    setLetter(true);
    setSettled(true);
    onEvent?.({ type: "progress", pct: 70 });
  };
  const replay = () => {
    clear();
    stop();
    drag.current = null;
    setLift(0);
    setPhase("dark");
    setSettled(false);
    setCanRead(false);
    setLetter(false);
    setRun((r) => r + 1);
  };

  const lit = phase !== "dark";
  const off = phase === "rose" || phase === "falling" || phase === "done";
  const titled = phase === "falling" || phase === "done";
  const { lower, frac } = framePair(lift, LAST);
  const hint = phase === "dark" ? s.light : phase === "glass" ? s.lift : phase === "rose" ? s.touch : null;

  const flicker = reduce ? { opacity: 1 } : { opacity: [0, 0.42, 0.12, 0.6, 0.34, 1] };
  const flickerT = reduce ? { duration: 0.6 } : { duration: 1.4, times: [0, 0.08, 0.15, 0.3, 0.4, 1], ease: "easeOut" as const };

  const rootStyle = { ...COVER_VARS, background: ROOM, color: CANDLE_INK, fontFamily: "var(--gift-font-body)" } as CSSProperties;
  const edgeMask = gapSides
    ? "linear-gradient(to right, transparent 0, #000 3.5%, #000 91%, transparent 100%)"
    : gapTop
      ? "linear-gradient(to bottom, transparent 0, rgba(0,0,0,.55) 4%, #000 10%, #000 100%)"
      : undefined;

  return (
    <div ref={rootRef} className="absolute inset-0 overflow-hidden select-none" style={rootStyle} data-testid="rose-dome" data-phase={phase}>
      {/* The room past the picture's edges: the same photograph, much bigger, blurred and dimmed, so no edge shows. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" style={{ opacity: decoded ? 1 : 0, transition: "opacity .6s ease" }}>
        <div className="absolute inset-[-12%]" style={{ filter: "blur(28px) brightness(.5) saturate(1.05)" }}>
          <img src={src("dark")} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 22%" }} />
          <img src={src("lift-00")} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 22%", opacity: lit ? 1 : 0, transition: "opacity 1.4s ease" }} />
          <img src={src(GONE)} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 22%", opacity: off ? 1 : 0, transition: "opacity 1.2s ease" }} />
        </div>
        <div className="absolute inset-0" style={{ background: "radial-gradient(80% 70% at 50% 60%, transparent 45%, rgba(10,6,3,.55))" }} />
        {gapSides ? (["left", "right"] as const).map((side) => <SideFill key={side} side={side} lit={lit} off={off} />) : null}
      </div>

      {/* The photograph: always its full width, standing on the bottom of the screen; full height and centred on anything wider. */}
      <div
        ref={stageRef}
        className="absolute bottom-0 left-1/2 -translate-x-1/2"
        style={{ height: PIC_H, aspectRatio: `${FRAME.w} / ${FRAME.h}`, maskImage: edgeMask, WebkitMaskImage: edgeMask }}
      >
        <div
          className="absolute top-0 left-0"
          style={{ width: FRAME.w, height: FRAME.h, transformOrigin: "0 0", transform: `scale(${scale || 0.0001})`, opacity: decoded && stage.ready ? 1 : 0, transition: "opacity .5s ease" }}
        >
          <img src={src("dark")} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 h-full w-full" style={{ visibility: off ? "hidden" : "visible" }} />
          <motion.div key={`lit-${run}`} className="absolute inset-0" initial={preview ? false : { opacity: 0 }} animate={lit ? (preview ? { opacity: 1 } : flicker) : { opacity: 0 }} transition={lit && !preview ? flickerT : { duration: 0 }}>
            {reduce ? (
              <>
                <img src={src("lift-00")} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 h-full w-full" />
                <img src={src(GONE)} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 h-full w-full" style={{ opacity: lift >= 1 ? 1 : 0, transition: preview ? undefined : "opacity .9s ease" }} data-frame={LAST} />
              </>
            ) : (
              LIFT.map((name, k) => {
                const shown = k === lower || k === lower + 1;
                return (
                  <img
                    key={name}
                    src={src(name)}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    decoding="async"
                    className="absolute inset-0 h-full w-full"
                    style={{ opacity: k === lower ? 1 : k === lower + 1 ? frac : 0, visibility: shown ? "visible" : "hidden" }}
                    data-frame={k}
                  />
                );
              })
            )}
          </motion.div>

          {phase === "falling" || phase === "done" ? <Petals key={`petals-${run}`} petals={petals} instant={settled || reduce} /> : null}

          {/* Where to touch: a faint warm glow over the thing, breathing. */}
          {hint && decoded ? (
            <Glow key={phase} at={phase === "dark" ? [FLAME[0], FLAME[1] + 20] : phase === "glass" ? [DOME_HIT[0] + DOME_HIT[2] / 2 - 10, DOME_HIT[1] + 60] : [ROSE_HIT[0] + ROSE_HIT[2] / 2, ROSE_HIT[1] + ROSE_HIT[3] / 2]} size={phase === "glass" ? 150 : 190} still={reduce} />
          ) : null}

          {phase === "dark" ? (
            <button type="button" aria-label={s.light} onClick={lightCandle} className="absolute cursor-pointer rounded-[40px] outline-none focus-visible:ring-[6px] focus-visible:ring-[rgba(245,230,207,.7)]" style={box(CANDLE_HIT)} data-testid="rose-candle" />
          ) : null}
          {phase === "glass" || phase === "lifting" ? (
            <button
              type="button"
              aria-label={s.lift}
              disabled={phase === "lifting"}
              onClick={onDomeClick}
              onPointerDown={onDomeDown}
              onPointerMove={onDomeMove}
              onPointerUp={onDomeUp}
              onPointerCancel={onDomeUp}
              className="absolute cursor-grab rounded-[60px] outline-none focus-visible:ring-[6px] focus-visible:ring-[rgba(245,230,207,.7)]"
              style={{ ...box(DOME_HIT), touchAction: "none" }}
              data-testid="rose-glass"
            />
          ) : null}
          {phase === "rose" ? (
            <button type="button" aria-label={s.touch} onClick={touchRose} className="absolute cursor-pointer rounded-full outline-none focus-visible:ring-[6px] focus-visible:ring-[rgba(245,230,207,.7)]" style={box(ROSE_HIT)} data-testid="rose-flower" />
          ) : null}
        </div>
      </div>

      {/* The words, over the dim window in the upper part of the screen, never over the flower. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center justify-center px-[calc(6*var(--u))] text-center" style={{ height: `calc(100cqh - ${PIC_H} * 0.53)`, paddingTop: "calc(4*var(--u))" }}>
        <AnimatePresence mode="wait">
          {titled ? (
            <Title key={`title-${run}`} line={line} forLine={s.for.replace("{name}", data.recipientName)} instant={settled} reduce={reduce} />
          ) : hint && decoded ? (
            <motion.p
              key={hint}
              aria-live="polite"
              className="text-[max(13px,calc(3.4*var(--u)))] leading-none tracking-[0.28em]"
              style={{ color: "rgba(245,230,207,.86)", textShadow: "0 1px 10px rgba(0,0,0,.7)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.25 } }}
              transition={{ delay: phase === "dark" ? 0.8 : 0.35, duration: 0.7 }}
              data-testid="rose-hint"
            >
              {hint}
            </motion.p>
          ) : null}
        </AnimatePresence>
        {canRead ? (
          <motion.button
            type="button"
            onClick={openLetter}
            className="pointer-events-auto mt-[max(12px,calc(6*var(--u)))] rounded-full px-[max(18px,calc(5.5*var(--u)))] py-[max(9px,calc(2.4*var(--u)))] text-[max(13px,calc(3.3*var(--u)))] leading-none font-semibold tracking-[0.06em] outline-none focus-visible:ring-4 focus-visible:ring-white/70"
            style={{ background: "rgba(var(--gift-accent-rgb), .92)", color: "var(--gift-on-accent)", boxShadow: "0 calc(1*var(--u)) calc(5*var(--u)) rgba(0,0,0,.45)" }}
            initial={settled || reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
            data-testid="rose-read"
          >
            {s.read}
          </motion.button>
        ) : null}
      </div>

      <AnimatePresence>
        {letter ? (
          <motion.div
            key={`letter-${run}`}
            className="absolute inset-0 z-30"
            style={{ background: `radial-gradient(90% 60% at 12% 100%, rgba(232,160,80,.16), transparent 60%), radial-gradient(120% 80% at 50% 0%, #22160e, ${ROOM} 70%)` }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.3 : 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <Letter data={data} mode={mode} line={line} s={s} still={preview || reduce} onBack={() => setLetter(false)} onEvent={onEvent} onReact={onReact} onMakeOne={onMakeOne} onReplay={preview ? undefined : replay} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <SoundToggle audio={audio} locale={data.locale} />
    </div>
  );
}

/** The picture's width on this screen. */
const PIC_W = `calc(${PIC_H} * ${FRAME.w} / ${FRAME.h})`;
/** How much of the picture's outer edge is stretched out to the side on a wide screen. */
const STRIP = 0.06;

/**
 * Past the picture's side on a wide screen: its own outer strip, mirrored, stretched out to the screen's edge and blurred,
 * so the window, the wall and the table go on at the same height instead of stopping.
 */
function SideFill({ side, lit, off }: { side: "left" | "right"; lit: boolean; off: boolean }) {
  const layers: [string, boolean][] = [["dark", true], ["lift-00", lit], [GONE, off]];
  const fade = `linear-gradient(to ${side}, #000 28%, rgba(0,0,0,.6) 62%, transparent 96%)`;
  return (
    <div className="absolute bottom-0" style={{ [side]: 0, width: `calc(50% - ${PIC_W} / 2 + 80px)`, height: PIC_H, maskImage: fade, WebkitMaskImage: fade, maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat" }}>
      <div className="absolute inset-[-60px]" style={{ filter: side === "right" ? "blur(44px) brightness(.5)" : "blur(26px) brightness(1.05)", transform: "scaleX(-1)" }}>
        {layers.map(([name, on]) => (
          <div
            key={name}
            className="absolute inset-0"
            style={{ backgroundImage: `url(${src(name)})`, backgroundSize: `${100 / STRIP}% 100%`, backgroundPosition: side === "left" ? "0 0" : "100% 0", opacity: on ? 1 : 0, transition: "opacity 1.3s ease" }}
          />
        ))}
      </div>
    </div>
  );
}

/** A soft warm light over the thing to touch. */
function Glow({ at, size, still }: { at: [number, number]; size: number; still: boolean }) {
  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute rounded-full"
      style={{ left: at[0] - size / 2, top: at[1] - size / 2, width: size, height: size, background: "radial-gradient(circle, rgba(255,214,160,.22), rgba(255,214,160,.08) 45%, transparent 70%)", mixBlendMode: "screen" }}
      initial={{ opacity: 0 }}
      animate={still ? { opacity: 0.8 } : { opacity: [0.25, 0.9, 0.25] }}
      transition={still ? { duration: 0.6 } : { duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
    />
  );
}

/** The four petals: each leaves the flower, sways down, turns, and lies where it lands. */
function Petals({ petals, instant }: { petals: Petal[]; instant: boolean }) {
  return (
    <>
      {petals.map((p) => {
        const end = { x: p.land.x, y: p.land.y, rotate: p.land.rot, scaleX: p.land.scale, scaleY: p.land.scale * p.land.flat, opacity: 1, filter: "brightness(.6) saturate(.9)" };
        return (
          <motion.img
            key={p.name}
            src={src(p.name)}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute top-0 left-0"
            style={{ width: p.w, height: p.h, marginLeft: -p.w / 2, marginTop: -p.h / 2, transformOrigin: "50% 50%" }}
            initial={instant ? end : { x: p.path.x[0], y: p.path.y[0], rotate: p.path.rotate[0], scaleX: 0.55, scaleY: 0.55, opacity: 0, filter: "brightness(1) saturate(1)" }}
            animate={
              instant
                ? end
                : {
                    x: p.path.x,
                    y: p.path.y,
                    rotate: p.path.rotate,
                    scaleX: [0.55, 0.9, 0.95, 0.9, 0.95, 0.9, 0.95, 0.9, p.land.scale * 1.02, p.land.scale],
                    scaleY: [0.55, 0.9, 0.7, 0.95, 0.75, 0.92, 0.7, 0.85, p.land.scale * p.land.flat * 1.1, p.land.scale * p.land.flat],
                    opacity: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1],
                    filter: [1, 1, 0.95, 0.95, 0.9, 0.9, 0.85, 0.8, 0.7, 0.6].map((b, k) => `brightness(${b}) saturate(${1 - k * 0.011})`),
                  }
            }
            transition={instant ? { duration: 0 } : { delay: p.delay, duration: p.duration, times: p.path.times, ease: "linear" }}
            data-petal={p.name}
          />
        );
      })}
    </>
  );
}

/** "for Grace", then the sender's line, coming up slowly like the title of a film. */
function Title({ line, forLine, instant, reduce }: { line: string; forLine: string; instant: boolean; reduce: boolean }) {
  const long = line.length > 24;
  const shadow = "0 0 calc(4*var(--u)) rgba(0,0,0,.65), 0 calc(.4*var(--u)) calc(1.4*var(--u)) rgba(0,0,0,.55)";
  return (
    <motion.div className="flex w-full max-w-[min(92cqw,640px)] flex-col items-center" exit={{ opacity: 0 }} data-testid="rose-title">
      <motion.p
        className="text-[max(11px,calc(2.9*var(--u)))] leading-none tracking-[0.34em] [overflow-wrap:anywhere]"
        style={{ color: "rgba(245,230,207,.82)", textShadow: shadow }}
        initial={instant ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduce ? 0.1 : 0.7, duration: reduce ? 0.6 : 1.6 }}
      >
        {forLine}
      </motion.p>
      <motion.h1
        className="mt-[max(8px,calc(3.2*var(--u)))] line-clamp-2 leading-[1.12] text-balance [overflow-wrap:anywhere]"
        style={{ fontFamily: "var(--gift-font-display)", fontSize: long ? "max(22px, calc(7.4*var(--u)))" : "max(26px, calc(9.2*var(--u)))", color: CANDLE_INK, textShadow: shadow }}
        initial={instant ? false : reduce ? { opacity: 0 } : { opacity: 0, y: 14, filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ delay: reduce ? 0.3 : 1.5, duration: reduce ? 0.8 : 2.6, ease: [0.25, 0.1, 0.25, 1] }}
      >
        {line}
      </motion.h1>
    </motion.div>
  );
}

const THEME: NightTheme = {
  card: "#1E140D",
  cardImage: "radial-gradient(120% 70% at 0% 100%, rgba(232,160,80,.09), transparent 60%)",
  ink: CANDLE_INK,
  soft: "rgba(232,190,130,.72)",
  accent: "#E7B877",
  edge: "rgba(232,190,130,.14)",
  dark: true,
  label: "rgba(232,190,130,.7)",
  face: "serif",
};

/** The letter, by candlelight: the words, the photos, the ending, and a way back to the rose. */
function Letter({
  data,
  mode,
  line,
  s,
  still,
  onBack,
  onEvent,
  onReact,
  onMakeOne,
  onReplay,
}: {
  data: TemplateProps<RoseDomeFields>["data"];
  mode: TemplateProps["mode"];
  line: string;
  s: (typeof S)["en"];
  still: boolean;
  onBack: () => void;
  onEvent?: TemplateProps["onEvent"];
  onReact?: () => void;
  onMakeOne?: () => void;
  onReplay?: () => void;
}) {
  return (
    <NightPage
      data={data}
      mode={mode}
      theme={THEME}
      still={still}
      eyebrow={s.from.replace("{name}", data.senderName)}
      gallery={s.photos}
      hero={
        <div className="flex flex-col items-center gap-[calc(3*var(--u))] text-center">
          <button
            type="button"
            onClick={onBack}
            className="rounded-full px-[calc(4*var(--u))] py-[calc(1.8*var(--u))] text-[calc(2.9*var(--u))] leading-none tracking-[0.18em] outline-none focus-visible:ring-4 focus-visible:ring-white/60"
            style={{ color: "var(--gift-accent-soft)", boxShadow: "inset 0 0 0 1px rgba(var(--gift-accent-rgb), .55)" }}
            data-testid="rose-back"
          >
            ← {s.back}
          </button>
          <p className="line-clamp-2 leading-[1.15] text-balance [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-display)", fontSize: "calc(6.4*var(--u))", color: CANDLE_INK }}>
            {line}
          </p>
        </div>
      }
      photo={(slot) => <CandlePhoto slot={slot} />}
      onEvent={onEvent}
      onReact={onReact}
      onMakeOne={onMakeOne}
      onReplay={onReplay}
    />
  );
}

function CandlePhoto({ slot }: { slot: PhotoSlot }) {
  const { photo, open } = slot;
  return (
    <figure className="m-0">
      <button type="button" onClick={open} aria-label={photo.alt || photo.caption || "photo"} className="block w-full cursor-zoom-in text-left outline-none focus-visible:ring-4 focus-visible:ring-white/60">
        <div className="relative overflow-hidden rounded-[calc(2*var(--u))]" style={{ boxShadow: "0 0 0 1px rgba(232,190,130,.16), 0 calc(5*var(--u)) calc(10*var(--u)) rgba(0,0,0,.6)" }}>
          <img src={photo.url} alt="" loading="lazy" draggable={false} className="block aspect-[4/5] w-full object-cover" style={{ filter: "saturate(.92) brightness(.96)" }} />
          <div aria-hidden="true" className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 20% 100%, rgba(255,170,90,.22), transparent 60%), radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(10,5,2,.45))", mixBlendMode: "soft-light" }} />
        </div>
      </button>
      {photo.caption ? (
        <figcaption className="mt-[calc(2.4*var(--u))] text-center text-[calc(3.4*var(--u))] leading-snug italic" style={{ fontFamily: "var(--gift-font-display)", color: "rgba(245,230,207,.8)" }}>
          {photo.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
