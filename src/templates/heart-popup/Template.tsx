"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { parseRichText } from "@/lib/gift/rich-text";
import type { TemplateProps } from "../types";
import { useGiftStrings } from "../_shared/i18n";
import { useGiftAudio } from "../_shared/hooks/use-gift-audio";
import { useContainerSize } from "../_shared/hooks/use-container-size";
import { MessageBody } from "../_shared/MessageBody";
import { Countdown } from "../_shared/Countdown";
import { SurpriseReveal } from "../_shared/SurpriseReveal";
import { EndScreen } from "../_shared/EndScreen";
import { SoundToggle } from "../_shared/SoundToggle";
import { hashString, mulberry32 } from "../_shared/random";
import { COVER_VARS, PAPER_GRAIN } from "../_shared/cover-kit";
import { fieldsSchema, type HeartPopupFields } from "./schema";
import { FRAME, FRAMES, META, src } from "./art-map";
import { rectToQuadCss, type Quad } from "./homography";

const S = {
  en: { open: "open the card", aria: "Open the card", read: "read the letter", back: "the card", love: "love, {name}", line: "you make my heart pop" },
  es: { open: "abre la tarjeta", aria: "Abrir la tarjeta", read: "leer la carta", back: "la tarjeta", love: "con amor, {name}", line: "contigo se me sale el corazón" },
};

const HAND = "var(--gift-font-hand)";
const INK = "#4A2620";
const LAST = FRAMES.length - 1;
/** How far a drag has to travel to open the card all the way, as a share of the picture's width. */
const DRAG_SPAN = 0.55;
/** The longest name the linings show before an ellipsis. */
const NAME_MAX = 14;
/** Where the photograph meets the scene continued past it on a wide screen. */
const EDGE_FADE = "linear-gradient(to right, transparent, #000 16%, #000 84%, transparent)";

/** The two pink linings of the open card, as quads in the frame's own pixels: top-left, top-right, bottom-right, bottom-left. */
function liningQuads(): { left: Quad; right: Quad } {
  const m = META[`frame-${String(LAST).padStart(2, "0")}`] as { left: [number, number][]; right: [number, number][] };
  const px = (p: [number, number]): [number, number] => [p[0] * FRAME.w, p[1] * FRAME.h];
  // Left lining: outer-top, spine-top, spine-bottom, outer-bottom. Right: spine-top, outer-top, outer-bottom, spine-bottom.
  // Both already run top-left, top-right, bottom-right, bottom-left.
  const [l0, l1, l2, l3] = m.left.map(px);
  const [r0, r1, r2, r3] = m.right.map(px);
  return { left: [l0, l1, l2, l3], right: [r0, r1, r2, r3] };
}
const LININGS = liningQuads();
/** The box each name is laid out in before it is bent onto its lining: about the lining's own size in the frame. */
const LINING_BOX = { w: 270, h: 440 };

function shortName(name: string): string {
  const chars = Array.from(name.trim());
  return chars.length > NAME_MAX ? `${chars.slice(0, NAME_MAX - 1).join("").trimEnd()}…` : chars.join("");
}

/** A name's size on the lining: shrinks with its length so it fits the strip below the glued hearts. */
function nameSize(text: string): number {
  const n = Array.from(text).length;
  return Math.round(Math.max(20, Math.min(38, 230 / (n * 0.5))));
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;
/** Opening curves end on the last frame, sag back a touch as the paper springs, and settle there again. */
function settleOpen(from: number, t: number, split: number, ease: (t: number) => number): number {
  if (t < split) return from + (1 - from) * ease(t / split);
  return 1 - 0.035 * Math.sin((Math.PI * (t - split)) / (1 - split));
}

/** Words that appear the way a pen writes them: left to right. */
function Written({ at, dur = 0.9, instant, children, className, style }: { at: number; dur?: number; instant: boolean; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={instant ? false : { clipPath: "inset(-10% 100% -25% -5%)" }}
      animate={{ clipPath: "inset(-10% -5% -25% -5%)" }}
      transition={{ delay: at, duration: dur, ease: "linear" }}
    >
      {children}
    </motion.div>
  );
}

/** A name written on one of the card's linings: laid out flat, then bent onto the paper in the photograph. */
function LiningName({ quad, lead, text, align, show, instant, delay, label }: { quad: Quad; lead?: string; text: string; align: "left" | "right"; show: boolean; instant: boolean; delay: number; label: string }) {
  const whole = lead ? `${lead} ${text}` : text;
  // "love, Sam" fits on one line; "con amor, Bartholomew" would shrink past reading, so the name gets a line of its own.
  const split = !!lead && nameSize(whole) < 30;
  const size = nameSize(split ? text : whole);
  return (
    <div
      className="pointer-events-none absolute top-0 left-0"
      style={{ width: LINING_BOX.w, height: LINING_BOX.h, transformOrigin: "0 0", transform: rectToQuadCss(LINING_BOX.w, LINING_BOX.h, quad), mixBlendMode: "multiply" }}
      data-testid={`lining-${align}`}
      aria-label={label}
    >
      <motion.div
        aria-hidden="true"
        className="absolute flex justify-center overflow-hidden whitespace-nowrap"
        style={{
          top: split ? "83%" : "86.5%",
          height: split ? "16%" : "12%",
          flexDirection: split ? "column" : undefined,
          alignItems: split ? (align === "left" ? "flex-start" : "flex-end") : "center",
          left: align === "left" ? "7%" : "9%",
          right: align === "left" ? "12%" : "6%",
          justifyContent: align === "left" ? "flex-start" : "flex-end",
          fontFamily: HAND,
          fontSize: size,
          lineHeight: 1,
          color: INK,
          transform: `rotate(${align === "left" ? -2.5 : -1.5}deg)`,
        }}
        initial={instant ? false : { opacity: 0, filter: "blur(3px)" }}
        animate={show ? { opacity: 0.9, filter: "blur(0px)" } : { opacity: 0, filter: "blur(3px)" }}
        transition={{ delay: instant ? 0 : delay, duration: instant ? 0 : 0.9, ease: "easeOut" }}
      >
        {split ? (
          <>
            <span style={{ fontSize: 26 }}>{lead}</span>
            <span>{text}</span>
          </>
        ) : (
          whole
        )}
      </motion.div>
    </div>
  );
}

type Phase = "closed" | "open" | "letter";

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<HeartPopupFields>) {
  const reduce = !!useReducedMotion();
  const s = S[data.locale] ?? S.en;
  const audio = useGiftAudio(data.music, mode !== "preview");
  const fields = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    return parsed.success ? parsed.data : fieldsSchema.parse({});
  }, [data.fields]);
  const preview = mode === "preview";
  const line = fields.line.trim() || s.line;

  const [phase, setPhase] = useState<Phase>(preview ? "open" : "closed");
  const [p, setP] = useState(preview ? 1 : 0);
  const [touched, setTouched] = useState(preview);
  const [decoded, setDecoded] = useState(false);
  /** Back from the letter: the card is already written on, so nothing writes itself again. */
  const [seen, setSeen] = useState(preview);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(false);
  const pRef = useRef(preview ? 1 : 0);
  const anim = useRef<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const started = useRef(false);
  const opening = useRef(false);
  const drag = useRef<{ id: number; x: number; p0: number; moved: boolean } | null>(null);
  const keepFrames = useRef<HTMLImageElement[]>([]);

  const stageRef = useRef<HTMLDivElement>(null);
  const stage = useContainerSize(stageRef);
  const rootRef = useRef<HTMLDivElement>(null);
  const root = useContainerSize(rootRef);
  /** The photograph does not reach the sides: the scene is continued past them. */
  const wide = root.ready && stage.ready && root.width - stage.width > 2;
  const scale = stage.width / FRAME.w;

  // Every photograph decoded up front, kept alive here, so scrubbing never waits on one. The card
  // shows once the first has decoded (the loading screen has already fetched them all).
  useEffect(() => {
    let alive = true;
    const imgs = FRAMES.map((name) => {
      const img = new Image();
      img.decoding = "async";
      img.src = src(name);
      return img;
    });
    keepFrames.current = imgs;
    imgs[0]
      .decode()
      .catch(() => undefined)
      .then(() => alive && setDecoded(true));
    imgs.slice(1).forEach((img) => img.decode().catch(() => undefined));
    const fallback = setTimeout(() => alive && setDecoded(true), 2500);
    return () => {
      alive = false;
      clearTimeout(fallback);
    };
  }, []);

  const stop = () => {
    if (anim.current !== null) cancelAnimationFrame(anim.current);
    anim.current = null;
  };
  const set = (v: number) => {
    pRef.current = v;
    setP(v);
  };
  const animate = (dur: number, curve: (t: number) => number, done?: () => void) => {
    stop();
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      set(curve(t));
      if (t < 1) anim.current = requestAnimationFrame(tick);
      else {
        anim.current = null;
        done?.();
      }
    };
    anim.current = requestAnimationFrame(tick);
  };
  const later = (ms: number, fn: () => void) => void timers.current.push(setTimeout(fn, ms));
  useEffect(
    () => () => {
      if (anim.current !== null) cancelAnimationFrame(anim.current);
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  const begin = () => {
    if (started.current) return;
    started.current = true;
    void audio.start();
    onEvent?.({ type: "started" });
  };
  const opened = () => {
    opening.current = false;
    setPlaying(false);
    set(1);
    setPhase("open");
    onEvent?.({ type: "progress", pct: 50 });
  };
  /** The whole opening, from wherever the card is: a tap, or Enter/Space on the card. */
  const play = () => {
    if (phase !== "closed" || opening.current) return;
    begin();
    setTouched(true);
    opening.current = true;
    setPlaying(true);
    if (reduce) {
      set(1);
      later(700, opened);
      return;
    }
    const from = pRef.current;
    animate(1400 * (1 - from) + 250, (t) => settleOpen(from, t, 0.84, easeInOut), opened);
  };
  const springOpen = () => {
    opening.current = true;
    const from = pRef.current;
    animate(380 + 420 * (1 - from), (t) => settleOpen(from, t, 0.62, easeOut), opened);
  };
  const settleShut = () => {
    const from = pRef.current;
    animate(260 + 340 * from, (t) => from * (1 - easeOut(t)));
  };

  // The nudge: the card cracks open a little every few seconds until it is first touched.
  useEffect(() => {
    if (preview || reduce || touched || phase !== "closed" || !decoded) return;
    let id: ReturnType<typeof setTimeout>;
    const nudge = () => {
      if (anim.current === null && !drag.current) animate(1000, (t) => 0.075 * Math.sin(Math.PI * t) ** 2);
      id = setTimeout(nudge, 3200);
    };
    id = setTimeout(nudge, 1400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview, reduce, touched, phase, decoded]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (phase !== "closed" || opening.current || !decoded) return;
    if (!touched) {
      stop();
      setTouched(true);
    }
    stop();
    drag.current = { id: e.pointerId, x: e.clientX, p0: pRef.current, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 7) return;
    if (!d.moved) {
      d.moved = true;
      begin();
    }
    if (reduce) return;
    const span = Math.max(120, (stage.width || 360) * DRAG_SPAN);
    set(Math.max(0, Math.min(1, d.p0 + Math.abs(dx) / span)));
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved || reduce) return play();
    if (pRef.current >= 0.5) springOpen();
    else settleShut();
  };
  const onPointerCancel = () => {
    if (!drag.current) return;
    drag.current = null;
    if (pRef.current >= 0.5) springOpen();
    else settleShut();
  };
  // Pointer taps are handled above; this is the keyboard's click (Enter or Space on the button).
  const onCardClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (e.detail === 0) play();
  };

  const toLetter = () => {
    setPhase("letter");
    setSeen(true);
    onEvent?.({ type: "progress", pct: 70 });
  };
  const replay = () => {
    stop();
    timers.current.forEach(clearTimeout);
    timers.current = [];
    opening.current = false;
    setPlaying(false);
    drag.current = null;
    set(0);
    setSeen(false);
    setTouched(false);
    setPhase("closed");
    setRun((r) => r + 1);
  };

  const isOpen = phase === "open";
  const instant = preview || seen || reduce;
  const f = p * LAST;
  const lower = Math.min(LAST - 1, Math.floor(f));
  const frac = f - lower;
  const opacityOf = (k: number): number => {
    if (reduce) return k === 0 ? 1 : k === LAST ? p : 0;
    return k === lower ? 1 : k === lower + 1 ? frac : 0;
  };
  const recipient = shortName(data.recipientName);
  const sender = shortName(data.senderName);
  const [loveLead] = s.love.split(" {name}");
  // On a short landscape screen the picture is small: the words and the buttons keep a size you can read.
  const ui = scale ? Math.max(1, 0.5 / scale) : 1;
  const lineSize = (Array.from(line).length > 24 ? 42 : 50) * (scale ? Math.max(1, 0.32 / scale) : 1);

  return (
    <div className="absolute inset-0 overflow-hidden select-none" style={{ ...COVER_VARS, background: "#2E2019", color: INK, fontFamily: "var(--gift-font-body)" }}>
      {/* The card: the photographs, a drag anywhere on them, and what is written on and above it. */}
      <div
        ref={rootRef}
        className="absolute inset-0"
        style={{ touchAction: phase === "closed" ? "none" : undefined, cursor: phase === "closed" ? "grab" : undefined, visibility: phase === "letter" ? "hidden" : undefined }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        data-testid="heart-popup-surface"
      >
        {/*
         * Past the photograph's edges on a wide screen: the scene goes on, blurred and a little darker, so the card
         * never floats on a slab. Each side is the photograph's own outer strip mirrored, so the wall and the table
         * meet the picture at the same height; under them, the whole frame blurred for anything else.
         */}
        {wide ? (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute inset-[-8%]" style={{ filter: "blur(30px) brightness(.6)" }}>
              <img src={src(FRAMES[0])} alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
            </div>
            {(["left", "right"] as const).map((side) => (
              <div
                key={side}
                className="absolute"
                style={{
                  top: "calc(50% - min(100cqh, 222cqw) / 2)",
                  [side]: "-40px",
                  width: `calc(50% - min(100cqh, 222cqw) * ${FRAME.w / FRAME.h / 2} + 80px)`,
                  height: "min(100cqh, 222cqw)",
                  backgroundImage: `url(${src(FRAMES[0])})`,
                  backgroundSize: "400% 100%",
                  backgroundPosition: side === "left" ? "0 0" : "100% 0",
                  transform: "scaleX(-1)",
                  filter: "blur(22px) brightness(.92)",
                }}
              />
            ))}
            <div className="absolute inset-0" style={{ background: "radial-gradient(70% 120% at 50% 50%, transparent 40%, rgba(25,15,10,.45))" }} />
          </div>
        ) : null}

        <div
          ref={stageRef}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            // Fills a phone's height (cropping a little off the sides, never the card); on anything
            // wider it is the whole photograph at full height.
            height: "min(100cqh, 222cqw)",
            aspectRatio: `${FRAME.w} / ${FRAME.h}`,
            maskImage: wide ? EDGE_FADE : undefined,
            WebkitMaskImage: wide ? EDGE_FADE : undefined,
          }}
        >
          {/* Everything inside is laid out in the photograph's own 720 × 1280 pixels and scaled to the stage. */}
          <div
            className="absolute top-0 left-0"
            style={{ width: FRAME.w, height: FRAME.h, transformOrigin: "0 0", transform: `scale(${scale || 0.0001})`, opacity: decoded && stage.ready ? 1 : 0, transition: "opacity .35s ease" }}
          >
            {FRAMES.map((name, k) => {
              const o = opacityOf(k);
              const used = reduce ? k === 0 || k === LAST : k === lower || k === lower + 1;
              return (
                <img
                  key={name}
                  src={src(name)}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  decoding="async"
                  className="absolute inset-0 h-full w-full"
                  style={{ opacity: o, visibility: used ? "visible" : "hidden", transition: reduce && k === LAST ? "opacity .7s ease" : undefined }}
                  data-frame={k}
                />
              );
            })}

            <LiningName key={`l-${run}`} quad={LININGS.left} text={recipient} align="left" show={isOpen} instant={instant} delay={1.5} label={data.recipientName} />
            <LiningName key={`r-${run}`} quad={LININGS.right} lead={loveLead} text={sender} align="right" show={isOpen} instant={instant} delay={2} label={s.love.replace("{name}", data.senderName)} />

            {/* The sender's line, written in the air above the card. */}
            <div className="pointer-events-none absolute flex items-center justify-center" style={{ left: 112, right: 112, top: 104, height: 228 }}>
              {isOpen ? (
                <Written
                  key={`line-${run}`}
                  at={instant ? 0 : 0.15}
                  dur={Math.min(1.8, 0.5 + Array.from(line).length * 0.045)}
                  instant={instant}
                  className="line-clamp-2 text-center text-balance"
                  style={{ fontFamily: HAND, fontSize: lineSize, lineHeight: 1.18, color: INK, transform: "rotate(-3deg)" }}
                >
                  <span data-testid="heart-popup-line">{line}</span>
                </Written>
              ) : null}
            </div>

            {/* The card itself is the button: Enter or Space opens it. */}
            <button
              type="button"
              aria-label={s.aria}
              disabled={phase !== "closed"}
              onClick={onCardClick}
              className="absolute rounded-[28px] outline-none focus-visible:ring-[6px] focus-visible:ring-white/80 disabled:pointer-events-none"
              style={{ left: 72, top: 372, width: 568, height: 524, background: "transparent", cursor: "inherit" }}
              data-testid="heart-popup-card"
            />

            <div className="absolute inset-x-0 flex items-start justify-center" style={{ top: 1094 }}>
              <AnimatePresence>
                {phase === "closed" && !playing && p < 0.4 ? (
                  <motion.p
                    key="hint"
                    aria-hidden="true"
                    className="pointer-events-none flex items-center gap-[12px] rounded-full font-semibold whitespace-nowrap"
                    style={{ fontSize: 27 * ui, padding: `${15 * ui}px ${30 * ui}px`, background: "rgba(255,248,240,.86)", color: "var(--gift-accent-deep)", boxShadow: "0 6px 22px rgba(50,25,15,.25)" }}
                    initial={reduce ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.25 } }}
                    transition={{ delay: reduce || touched ? 0 : 0.9, duration: 0.5 }}
                  >
                    <motion.span animate={reduce || touched ? undefined : { x: [0, -6, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>
                      ‹
                    </motion.span>
                    {s.open}
                    <motion.span animate={reduce || touched ? undefined : { x: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>
                      ›
                    </motion.span>
                  </motion.p>
                ) : null}
                {isOpen ? (
                  <motion.button
                    key={`read-${run}`}
                    type="button"
                    onClick={toLetter}
                    className="rounded-full font-semibold whitespace-nowrap outline-none focus-visible:ring-[6px] focus-visible:ring-white/80"
                    style={{ fontSize: 28 * ui, padding: `${17 * ui}px ${36 * ui}px`, background: "rgba(255,248,240,.9)", color: "var(--gift-accent-deep)", boxShadow: "0 6px 22px rgba(50,25,15,.28)" }}
                    initial={instant ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: instant ? 0 : 2.9, duration: 0.5 }}
                  >
                    {s.read} →
                  </motion.button>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {phase === "letter" ? (
          <LetterPage key={`letter-${run}`} data={data} mode={mode} reduce={reduce} backLabel={s.back} onBack={() => setPhase("open")} onEvent={onEvent} onReact={onReact} onMakeOne={onMakeOne} onReplay={preview ? undefined : replay} />
        ) : null}
      </AnimatePresence>

      <SoundToggle audio={audio} locale={data.locale} className="bg-black/20 text-white" />
    </div>
  );
}

/** Blush washi tape holding a photo to the card. */
function Tape({ style }: { style?: CSSProperties }) {
  return (
    <span
      aria-hidden="true"
      style={{
        position: "absolute",
        background: "repeating-linear-gradient(135deg, rgba(255,255,255,.35) 0 calc(1.2*var(--k)), transparent calc(1.2*var(--k)) calc(2.4*var(--k))), #F2B8BD",
        opacity: 0.88,
        boxShadow: "0 calc(.3*var(--k)) calc(.8*var(--k)) rgba(90,30,30,.16)",
        ...style,
      }}
    />
  );
}

/** A small red paper heart, the card's own, at the top of the letter. */
function PaperHeart({ size }: { size: string }) {
  return (
    <svg viewBox="0 0 40 36" width={size} height={size} aria-hidden="true" style={{ display: "block", filter: "drop-shadow(0 2px 2px rgba(90,20,25,.25))" }}>
      <path d="M20 34 C 8 25, 1 18, 1 10.5 C 1 5, 5 1, 10.2 1 C 14.3 1, 17.6 3.4, 20 7 C 22.4 3.4, 25.7 1, 29.8 1 C 35 1, 39 5, 39 10.5 C 39 18, 32 25, 20 34 Z" fill="#C8202E" />
      <path d="M20 7 L20 34" stroke="rgba(255,240,235,.55)" strokeWidth="0.8" />
    </svg>
  );
}

/** Inside the card: the letter on cream card paper, the photos taped on, and the ending. */
function LetterPage({
  data,
  mode,
  reduce,
  backLabel,
  onBack,
  onEvent,
  onReact,
  onMakeOne,
  onReplay,
}: {
  data: TemplateProps<HeartPopupFields>["data"];
  mode: TemplateProps["mode"];
  reduce: boolean;
  backLabel: string;
  onBack: () => void;
  onEvent?: TemplateProps["onEvent"];
  onReact?: () => void;
  onMakeOne?: () => void;
  onReplay?: () => void;
}) {
  const t = useGiftStrings(data.locale);
  const blocks = useMemo(() => parseRichText(data.message), [data.message]);
  const photos = data.photos.slice(0, 6);
  const tilts = useMemo(() => {
    const rand = mulberry32(hashString(`${data.senderName}|${data.recipientName}|popup`));
    return photos.map((_, i) => (i % 2 ? 1 : -1) * (1 + rand() * 2));
  }, [data.senderName, data.recipientName, photos]);
  const endRef = useRef<HTMLDivElement>(null);
  const ended = useRef(false);
  const fire = useCallback(() => {
    if (ended.current) return;
    ended.current = true;
    onEvent?.({ type: "ended" });
  }, [onEvent]);
  useEffect(() => {
    const el = endRef.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && fire(), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [fire]);

  const ink = "#3E2626";
  return (
    <motion.div
      className="absolute inset-0 overflow-y-auto scrollbar-none"
      style={{ backgroundColor: "#EFD3CF", backgroundImage: `${PAPER_GRAIN}, radial-gradient(120% 80% at 50% 0%, #F6E1DC, #E6BFBA)`, backgroundBlendMode: "multiply, normal" }}
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.25 } }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      data-testid="heart-popup-letter"
    >
      <button
        type="button"
        onClick={onBack}
        className="sticky top-3 left-3 z-10 ml-3 mt-3 rounded-full px-4 py-2 text-[13px] font-semibold outline-none focus-visible:ring-4 focus-visible:ring-white/80"
        style={{ background: "rgba(255,248,240,.85)", color: "var(--gift-accent-deep)", boxShadow: "0 4px 14px rgba(80,30,30,.16)" }}
      >
        ‹ {backLabel}
      </button>
      <div
        className="relative mx-auto mt-[max(2cqh,12px)] mb-[max(7cqh,44px)] w-[min(90cqw,540px)] p-[min(2.6cqw,14px)]"
        style={{ background: "#F3E6D3", boxShadow: "0 18px 50px rgba(90,30,35,.28)", "--k": "min(1cqw, 5.4px)" } as CSSProperties}
      >
        {/* The cream card, and inside its border the blush lining the words are written on. */}
        <div className="relative px-[min(6cqw,34px)] pt-[min(12cqw,60px)] pb-[min(9cqw,48px)]" style={{ backgroundColor: "#FBEDE6", backgroundImage: PAPER_GRAIN, backgroundBlendMode: "multiply", color: ink }}>
          <div className="absolute top-[min(3.5cqw,18px)] left-1/2 -translate-x-1/2">
            <PaperHeart size="calc(8*var(--k))" />
          </div>
          <MessageBody data={data} blocks={blocks} mode={mode} tone="light" face="hand" />

          {photos.length ? (
            <div className="mt-10 flex flex-col items-center gap-9">
              {photos.map((photo, i) => (
                <figure key={photo.url} className="relative w-[82%] bg-white p-[3.5%] pb-[4%] shadow-[0_8px_22px_rgba(80,30,30,.2)]" style={{ transform: `rotate(${tilts[i]}deg)` }}>
                  <Tape style={{ left: "50%", top: "calc(-3*var(--k))", width: "calc(18*var(--k))", height: "calc(6*var(--k))", transform: `translateX(-50%) rotate(${-tilts[i] * 1.5}deg)` }} />
                  <img src={photo.url} alt={photo.alt ?? ""} className="aspect-[4/5] w-full object-cover" draggable={false} loading="lazy" />
                  {photo.caption ? (
                    <figcaption className="pt-[4%] text-center text-[clamp(1.15rem,5.4cqw,1.5rem)] leading-tight" style={{ fontFamily: HAND, color: ink }}>
                      {photo.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </div>
          ) : null}

          {data.countdown ? (
            <div className="mt-10 rounded-2xl border border-black/10 bg-white/60 p-5">
              <Countdown countdown={data.countdown} locale={data.locale} tone="light" />
            </div>
          ) : null}
          {data.surprise ? (
            <div className="mt-6 rounded-2xl border border-black/10 bg-white/60 p-5">
              <p className="mb-4 text-center text-[11px] tracking-[0.25em] uppercase opacity-55">{t("ps")}</p>
              <SurpriseReveal surprise={data.surprise} locale={data.locale} tone="light" onReveal={() => onEvent?.({ type: "surprise" })} />
            </div>
          ) : null}
          <div ref={endRef} className="pt-10">
            <EndScreen data={data} tone="light" onReact={onReact} onMakeOne={onMakeOne} onReplay={onReplay} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
