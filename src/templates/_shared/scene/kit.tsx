"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, type TargetAndTransition } from "motion/react";
import type { GiftData } from "@/lib/gift/schema";
import type { TemplateEvent, TemplateMode, TemplateProps } from "../../types";
import { useGiftAudio, type GiftAudio } from "../hooks/use-gift-audio";
import { SoundToggle } from "../SoundToggle";
import { COVER_VARS } from "../cover-kit";
import { MUSIC_CEILING } from "../night/sound-math";
import { useTimers } from "../night/use-timers";
import { EndScroll, stepLabel, StepExtra, StepWords, useNoteSteps, useStepKeys, useSteps, type NoteStep } from "../holiday/steps";
import { mulberry32 } from "../random";
import { prime } from "../synth";
import { FRAME, putBack, useSceneStage, type P2, type Stage } from "./stage";

/**
 * What the nine scene gifts have in common around their scene: the song, the one "started", the letter
 * laid over the scene (which stays where it is, dimmed), the hint, the read button, and playing it again.
 */
export type Flow = {
  readonly reduce: boolean;
  readonly preview: boolean;
  /** Nothing moves by itself: the editor's still, or less motion asked for. */
  readonly still: boolean;
  readonly audio: GiftAudio;
  /** The first touch: the song may play now. */
  readonly begin: () => void;
  readonly pct: (n: number) => void;
  readonly letter: boolean;
  readonly open: () => void;
  readonly shut: () => void;
  /** Counts the times it has been played, to key what must start afresh. */
  readonly run: number;
  readonly again: () => void;
  readonly after: (ms: number, fn: () => void) => void;
};

export function useFlow<T extends Record<string, unknown>>(data: GiftData<T>, mode: TemplateMode, onEvent: TemplateProps["onEvent"], reset: () => void): Flow {
  const reduce = !!useReducedMotion();
  const preview = mode === "preview";
  const audio = useGiftAudio(data.music, !preview, MUSIC_CEILING);
  const { after, clear } = useTimers();
  const begun = useRef(false);
  const [letter, setLetter] = useState(false);
  const [run, setRun] = useState(0);
  const event = useRef(onEvent);
  const back = useRef(reset);
  useEffect(() => {
    event.current = onEvent;
    back.current = reset;
  });
  const { start } = audio;
  const begin = useCallback(() => {
    if (preview) return;
    // The sounds' output opens before the song's: the other way round Chrome holds the page still for a second.
    prime();
    void start();
    if (begun.current) return;
    begun.current = true;
    event.current?.({ type: "started" });
  }, [preview, start]);
  const pct = useCallback(
    (n: number) => {
      if (!preview) event.current?.({ type: "progress", pct: n });
    },
    [preview],
  );
  const open = useCallback(() => {
    setLetter(true);
    pct(30);
  }, [pct]);
  const shut = useCallback(() => setLetter(false), []);
  const again = useCallback(() => {
    clear();
    back.current();
    setLetter(false);
    setRun((r) => r + 1);
  }, [clear]);
  return { reduce, preview, still: preview || reduce, audio, begin, pct, letter, open, shut, run, again, after };
}

/** The gift's root: the scene, what is said over it, and the letter on top when it is open. */
export function GiftShell({
  flow,
  data,
  id,
  phase,
  room,
  ink,
  next,
  letter,
  dim = "rgba(6,6,10,.62)",
  songAt,
  children,
  rootRef,
}: {
  flow: Flow;
  data: Pick<GiftData, "locale">;
  id: string;
  phase: string;
  /** The colour of the dark before the picture is there. */
  room: string;
  ink: string;
  /** What Enter or Space does with nothing in particular focused: the next thing, as a tap would. */
  next?: (() => void) | null;
  letter: ReactNode;
  /** Laid over the scene while the letter is read. */
  dim?: string;
  /** How far down a demo's song button lies on the first screen (SongStrip.tsx), where it is on nothing that is there to be touched or looked at. */
  songAt: string;
  children: ReactNode;
  rootRef: React.RefObject<HTMLDivElement | null>;
}) {
  const forward = useRef(next);
  useEffect(() => {
    forward.current = next;
  });
  const { preview, letter: open } = flow;
  useEffect(() => {
    if (preview || open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const t = e.target as HTMLElement | null;
      if (t && t !== document.body && t !== rootRef.current) return;
      if (!forward.current) return;
      e.preventDefault();
      forward.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview, open, rootRef]);
  return (
    <div ref={rootRef} onScroll={putBack} className={`${FRAME} select-none`} style={{ ...COVER_VARS, background: room, color: ink, fontFamily: "var(--gift-font-body)", WebkitTouchCallout: "none" } as CSSProperties} data-testid={id} data-phase={phase}>
      <div className="absolute inset-0" inert={open}>
        {children}
      </div>
      <AnimatePresence>
        {open ? (
          <motion.div key={`letter-${flow.run}`} className="absolute inset-0 z-30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: flow.reduce ? 0.25 : 0.6 }} data-testid={`${id}-letter`}>
            <div aria-hidden="true" className="absolute inset-0" style={{ background: dim }} />
            {letter}
          </motion.div>
        ) : null}
      </AnimatePresence>
      <span data-sound-anchor="" aria-hidden="true" className="pointer-events-none invisible absolute left-1/2 size-0" style={{ top: songAt }} />
      <SoundToggle audio={flow.audio} locale={data.locale} />
    </div>
  );
}

/**
 * Something laid over the scene at a place in it, but drawn in the screen's own units, so its words
 * are the same size whatever the scene's scale. `x` and `y` are the picture's pixels.
 */
export function Over({ stage, at, children, className, style }: { stage: Stage; at: P2; children: ReactNode; className?: string; style?: CSSProperties }) {
  const { fit } = stage;
  return (
    <div className={`absolute ${className ?? ""}`} style={{ left: fit.x + at.x * fit.s, top: fit.y + at.y * fit.s, ...style }}>
      {children}
    </div>
  );
}

const SHADOW = "0 0 calc(3.4*var(--u)) rgba(0,0,0,.6), 0 1px calc(1.2*var(--u)) rgba(0,0,0,.6)";

/** What to do next, in a few small words. `at`: from the top or the bottom of the screen. */
export function Hint({ text, at = "bottom", offset, delay = 0.5, color = "rgba(255,248,236,.94)", shade, testid }: { text: string | null; at?: "top" | "bottom"; offset?: string; delay?: number; color?: string; /** A soft dark behind the words, for a bright picture. */ shade?: string; testid?: string }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 z-10 flex justify-center px-[calc(16*var(--u))]" style={at === "top" ? { top: offset ?? "max(22px, calc(7*var(--u)))" } : { bottom: offset ?? "calc(max(26px, 9*var(--u)) + env(safe-area-inset-bottom))" }}>
      <AnimatePresence mode="wait">
        {text ? (
          <motion.p
            key={text}
            aria-live="polite"
            className="relative text-center text-[max(14px,calc(3.7*var(--u)))] leading-[1.35] tracking-[0.12em] text-balance"
            style={{ color, textShadow: SHADOW }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ delay, duration: 0.6 }}
            data-testid={testid ?? "hint"}
          >
            {shade ? <span aria-hidden="true" className="absolute inset-[-1.6em_-3.2em] -z-10" style={{ background: `radial-gradient(closest-side, ${shade}, transparent)` }} /> : null}
            {text}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/** The one button of the gift that is a button: read the letter. */
export function ReadButton({ children, onClick, still, delay = 0, testid = "read" }: { children: ReactNode; onClick: () => void; still: boolean; delay?: number; testid?: string }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className="pointer-events-auto cursor-pointer rounded-full px-[max(20px,calc(6*var(--u)))] py-[max(11px,calc(3*var(--u)))] text-[max(14px,calc(3.7*var(--u)))] leading-none font-semibold tracking-[0.04em] outline-none focus-visible:ring-4 focus-visible:ring-white/70"
      style={{ background: "var(--gift-accent)", color: "var(--gift-on-accent)", boxShadow: "0 calc(1*var(--u)) calc(5*var(--u)) rgba(0,0,0,.5)" }}
      initial={still ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: still ? 0 : delay, duration: 0.7 }}
      data-testid={testid}
    >
      {children}
    </motion.button>
  );
}

/** "for Emma" and the sender's line, coming up like a film's title. */
export function Title({ eyebrow, line, still, delay = 0.2, color = "#FFF6E6", soft = "rgba(255,240,214,.82)", testid = "title", size = 1, className }: { eyebrow?: string; line: string; still: boolean; delay?: number; color?: string; soft?: string; testid?: string; size?: number; className?: string }) {
  const n = line.length;
  const u = (n > 34 ? 6.6 : n > 20 ? 7.8 : 9.4) * size;
  return (
    <motion.div className={`flex w-full max-w-[min(90cqw,640px)] flex-col items-center text-center ${className ?? ""}`} exit={{ opacity: 0 }} data-testid={testid}>
      {eyebrow ? (
        <motion.p className="mb-[calc(2.4*var(--u))] text-[max(12px,calc(3.1*var(--u)))] leading-none tracking-[0.3em] [overflow-wrap:anywhere]" style={{ color: soft, textShadow: SHADOW }} initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: still ? 0 : delay, duration: 1.2 }}>
          {eyebrow}
        </motion.p>
      ) : null}
      <motion.h1
        className="leading-[1.12] text-balance [overflow-wrap:anywhere]"
        style={{ fontFamily: "var(--gift-font-display)", fontSize: `max(${Math.round(u * 2.9)}px, calc(${u.toFixed(1)}*var(--u)))`, color, textShadow: SHADOW }}
        initial={still ? false : { opacity: 0, y: 12, filter: "blur(5px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ delay: still ? 0 : delay + 0.5, duration: 1.7, ease: [0.25, 0.1, 0.25, 1] }}
      >
        {line}
      </motion.h1>
    </motion.div>
  );
}

/**
 * Where a finger should go: a soft dot that travels from one place to another and starts over, or
 * breathes where it is when there is nowhere to go. In the scene's pixels.
 */
export function Cue({ from, to, still, delay = 0.9, size = 74, tint = "255,240,210" }: { from: P2; to?: P2; still: boolean; delay?: number; size?: number; tint?: string }) {
  const { fit } = useSceneStage();
  const d = Math.max(size, 34 / fit.s);
  const base: CSSProperties = { left: from.x - d / 2, top: from.y - d / 2, width: d, height: d, background: `radial-gradient(circle, rgba(${tint},.95) 0%, rgba(${tint},.5) 30%, rgba(${tint},.16) 52%, transparent 70%)`, mixBlendMode: "screen" };
  const move: TargetAndTransition = still ? { opacity: 0.7 } : to ? { x: [0, 0, to.x - from.x, to.x - from.x], y: [0, 0, to.y - from.y, to.y - from.y], opacity: [0, 1, 1, 0], scale: [1.35, 1, 1, 1.25] } : { opacity: [0, 0.9, 0], scale: [0.7, 1.05, 1.35] };
  return <motion.span aria-hidden="true" className="pointer-events-none absolute rounded-full" style={base} initial={{ opacity: 0 }} animate={move} transition={still ? { duration: 0.5 } : { duration: to ? 2.2 : 1.9, times: to ? [0, 0.16, 0.8, 1] : undefined, delay, repeat: Infinity, repeatDelay: 0.7, ease: "easeInOut" }} data-cue="" />;
}

const BURST_CSS = `
.sc-bit{position:absolute;left:0;top:0;opacity:0;animation:sc-bit var(--d) cubic-bezier(.12,.75,.35,1) var(--o) forwards}
@keyframes sc-bit{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}10%{opacity:1}60%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) rotate(var(--r)) scale(1)}}
@media (prefers-reduced-motion: reduce){.sc-bit{animation:none}}
`;
/** Bits thrown from a place in the scene, falling a little, and gone. A new `key` throws them again. */
export function Burst({ at, count = 26, reach = 320, fall = 160, colors, size = [9, 20], seed = 1, paper = false, ms = 1300 }: { at: P2; count?: number; reach?: number; fall?: number; colors: readonly string[]; size?: readonly [number, number]; seed?: number; paper?: boolean; ms?: number }) {
  const bits = useMemo(() => {
    const rnd = mulberry32(seed);
    return Array.from({ length: count }, (_, i) => {
      const a = (Math.PI * 2 * i) / count + rnd() * 0.7;
      const r = reach * (0.3 + rnd() * 0.7);
      const w = size[0] + rnd() * (size[1] - size[0]);
      return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.8 + fall * (0.5 + rnd()), w, h: paper ? w * (0.35 + rnd() * 0.5) : w, r: Math.round((rnd() - 0.5) * 900), c: colors[i % colors.length], d: ms * (0.75 + rnd() * 0.5), o: rnd() * 60 };
    });
  }, [count, reach, fall, colors, size, seed, paper, ms]);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute" style={{ left: at.x, top: at.y }}>
      <style>{BURST_CSS}</style>
      {bits.map((b, i) => (
        <span key={i} className="sc-bit" style={{ width: b.w, height: b.h, background: b.c, borderRadius: paper ? 1 : "50%", boxShadow: paper ? undefined : `0 0 ${b.w}px ${b.c}`, "--x": `${b.x.toFixed(0)}px`, "--y": `${b.y.toFixed(0)}px`, "--r": `${b.r}deg`, "--d": `${b.d.toFixed(0)}ms`, "--o": `${b.o.toFixed(0)}ms` } as CSSProperties} />
      ))}
    </div>
  );
}

export type StepCard = { readonly step: NoteStep; readonly index: number; readonly count: number; readonly inner: ReactNode };

/**
 * A letter that is gone through one thing at a time. The gift draws what each step is written on
 * (`card`); this keeps the place in it, the keys and the swipe, the arrows at the foot, and an
 * end that scrolls inside its card if it has to.
 */
export function StepNote<T extends Record<string, unknown>>({
  data,
  mode,
  flow,
  accent,
  tone,
  limit = 220,
  size,
  face,
  greeting,
  ink = "#fff8ec",
  card,
  photo,
  enter = { initial: { opacity: 0, y: 40, rotate: 1.5 }, animate: { opacity: 1, y: 0, rotate: 0 }, exit: { opacity: 0, y: -28 } },
  onStep,
  lead,
  onEvent,
  onReact,
  onMakeOne,
}: {
  data: GiftData<T>;
  mode: TemplateMode;
  flow: Flow;
  accent: string;
  tone: "light" | "dark";
  /** The most letters on one step. */
  limit?: number;
  size?: string;
  face?: "serif" | "hand";
  greeting?: string | null;
  /** The arrows and the count at the foot. */
  ink?: string;
  card: (c: StepCard) => ReactNode;
  photo: (photo: Extract<NoteStep, { kind: "photo" }>["photo"], index: number) => ReactNode;
  enter?: { initial: TargetAndTransition; animate: TargetAndTransition; exit: TargetAndTransition };
  /** A step has been gone to (for a sound). */
  onStep?: (index: number) => void;
  /** Above the words of the first step. */
  lead?: ReactNode;
  onEvent?: (event: TemplateEvent) => void;
  onReact?: () => void;
  onMakeOne?: () => void;
}) {
  const steps = useNoteSteps(data as unknown as GiftData, limit);
  const at = useSteps(steps.length, mode, onEvent);
  const go = (to: number) => {
    const next = Math.max(0, Math.min(steps.length - 1, to));
    if (next === at.index) return;
    onStep?.(next);
    at.go(next);
  };
  const swipe = useStepKeys(() => go(at.index + 1), () => go(at.index - 1));
  const step = steps[at.index];
  const inner =
    step.kind === "words" ? (
      <EndScroll>
        {/* clipped here, or a line still sliding in would count as something left to scroll to */}
        <div className={`mx-[-.4em] overflow-hidden px-[.4em] pt-[.1em] ${step.last ? "pb-[calc(4*var(--u))]" : "pb-[.2em]"}`}>
        {step.first ? lead : null}
        <StepWords data={data} step={step} accent={accent} size={size} face={face} still={flow.still} greeting={greeting} />
        </div>
      </EndScroll>
    ) : step.kind === "photo" ? (
      photo(step.photo, step.index)
    ) : (
      <EndScroll give="calc(2*var(--u))">
        <StepExtra step={step} data={data as unknown as GiftData} tone={tone} compact onEvent={onEvent} onReact={onReact} onMakeOne={onMakeOne} onReplay={flow.preview ? undefined : flow.again} />
      </EndScroll>
    );
  const arrow = "grid size-[max(46px,calc(11.5*var(--u)))] cursor-pointer place-items-center rounded-full outline-none transition-opacity focus-visible:ring-4 focus-visible:ring-white/70 disabled:cursor-default disabled:opacity-0";
  const disc: CSSProperties = { background: "rgba(255,255,255,.12)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.26)", color: ink };
  return (
    <div className="absolute inset-0 flex flex-col items-center" {...swipe} style={{ touchAction: "pan-y" }}>
      <div className="relative min-h-0 w-full flex-1">
        <AnimatePresence mode="wait" initial={!flow.still}>
          <motion.div key={at.index} className="absolute inset-0 grid grid-rows-[minmax(0,1fr)] place-items-center px-[calc(5*var(--u))] pt-[max(58px,calc(14*var(--u)))] pb-[calc(2*var(--u))]" initial={flow.still ? { opacity: 0 } : enter.initial} animate={flow.still ? { opacity: 1 } : enter.animate} exit={flow.still ? { opacity: 0 } : enter.exit} transition={{ duration: flow.still ? 0.15 : 0.42, ease: [0.22, 1, 0.36, 1] }} data-step={step.kind}>
            {card({ step, index: at.index, count: steps.length, inner })}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex shrink-0 items-center gap-[calc(7*var(--u))] pt-[calc(2*var(--u))]" style={{ paddingBottom: "calc(max(18px, 6*var(--u)) + env(safe-area-inset-bottom))" }}>
        <button type="button" className={arrow} style={disc} aria-label={stepLabel(data.locale, "back")} disabled={at.first} onClick={() => go(at.index - 1)} data-testid="step-back">
          <Chevron back />
        </button>
        <span className="min-w-[4ch] text-center text-[max(13px,calc(3.2*var(--u)))] tracking-[0.16em] tabular-nums" style={{ color: ink, opacity: 0.8 }}>
          {at.index + 1} / {steps.length}
        </span>
        <button type="button" className={arrow} style={{ ...disc, background: "rgba(255,255,255,.2)" }} aria-label={stepLabel(data.locale, "next")} disabled={at.last} onClick={() => go(at.index + 1)} data-testid="step-next">
          <Chevron />
        </button>
      </div>
    </div>
  );
}

function Chevron({ back }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-[45%]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: back ? "scaleX(-1)" : undefined }}>
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

/** Snow, near and far, falling down the whole screen. Drawn once by the browser and moved; nothing when still. */
export function Snow({ seed = 1, count = 44, still }: { seed?: number; count?: number; still: boolean }) {
  const flakes = useMemo(() => {
    const rnd = mulberry32(seed);
    return Array.from({ length: count }, (_, i) => {
      const near = i % 9 === 0;
      const size = near ? 1.6 + rnd() * 1.3 : 0.45 + rnd() * 0.75;
      return { x: rnd() * 104 - 2, size, near, d: near ? 6 + rnd() * 3 : 10 + rnd() * 9, o: -rnd() * 19, dx: (rnd() - 0.35) * 16, a: near ? 0.3 + rnd() * 0.2 : 0.55 + rnd() * 0.4 };
    });
  }, [seed, count]);
  if (still) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <style>{`.sc-flake{position:absolute;top:-4%;border-radius:50%;animation:sc-fall var(--d) linear var(--o) infinite;will-change:transform}@keyframes sc-fall{to{transform:translate(var(--dx),110cqh)}}@media (prefers-reduced-motion: reduce){.sc-flake{animation:none;opacity:0!important}}`}</style>
      {flakes.map((f, i) => (
        <span key={i} className="sc-flake" style={{ left: `${f.x}%`, width: `calc(${f.size.toFixed(2)}*var(--u))`, height: `calc(${f.size.toFixed(2)}*var(--u))`, opacity: f.a, background: f.near ? "radial-gradient(circle, rgba(255,255,255,.95), rgba(255,255,255,.35) 55%, transparent 72%)" : "#fff", "--d": `${f.d.toFixed(1)}s`, "--o": `${f.o.toFixed(1)}s`, "--dx": `calc(${f.dx.toFixed(1)}*var(--u))` } as CSSProperties} />
      ))}
    </div>
  );
}
