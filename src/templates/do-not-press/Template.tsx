"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { TemplateProps } from "../types";
import { useGiftAudio } from "../_shared/hooks/use-gift-audio";
import { useContainerSize } from "../_shared/hooks/use-container-size";
import { SoundToggle } from "../_shared/SoundToggle";
import { COVER_VARS } from "../_shared/cover-kit";
import { NightPage, type NightTheme, type PhotoSlot } from "../_shared/night/NightPage";
import { useTimers } from "../_shared/night/use-timers";
import { MUSIC_CEILING } from "../_shared/night/sound-math";
import { fieldsSchema, type DoNotPressFields } from "./schema";
import { FRAME, src } from "./art-map";
import { rectToQuadCss } from "./homography";
import { playButton, playCover, playPowerDown, playStampPlate, startAlarm, stopAlarm } from "./sounds";
import { BUTTON, BUTTON_HIT, COVER_HIT, DESK_ART, LABEL_BOX, LABEL_LINE_HEIGHT, LABEL_QUAD, TAPE_BOX, TAPE_QUAD, after, fitLabel, tapeSize, wordsFor, type FrameName } from "./scene";

const S = {
  en: {
    lift: "lift the cover",
    button: "the red button",
    read: "read the letter",
    back: "back to the button",
    for: "for {name}",
    from: "a letter from {name}",
    photos: "what the button was hiding",
  },
  es: {
    lift: "levanta la tapa",
    button: "el botón rojo",
    read: "leer la carta",
    back: "volver al botón",
    for: "para {name}",
    from: "una carta de {name}",
    photos: "lo que escondía el botón",
  },
};

const FRAMES: readonly FrameName[] = ["closed", "open", "down", "alarm", "alarm-down", "off"];
/** The engraved plate's white, and the warm white the last line is said in. */
const ENGRAVED = "#D9D4C8";
const ENGRAVED_RED = "#ECCAC2";
const TAPE_INK = "#14151C";
const DARK_INK = "#F3E6D2";
const ROOM = "#0B0A0C";
/** The picture's height on this screen: the full width of a phone, or the full height of anything wider. */
const PIC_H = `min(100cqh, calc(100cqw * ${FRAME.h} / ${FRAME.w}))`;
/** The words above the desk run down to this share of the picture: the dark over the lamps. */
const TOP_BAND = 0.27;

type Phase = "closed" | "armed" | "pressing" | "dark" | "done";

/** A press is held at least this long, so a quick tap still shows the button going in. */
const HOLD_MS = 120;
/** Lights out, then this long of nothing before the last line comes up, then this long before the letter is offered. */
const DARK_MS = 1400;
const READ_MS = 2000;

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<DoNotPressFields>) {
  const reduce = !!useReducedMotion();
  const locale = data.locale === "es" ? "es" : "en";
  const s = S[locale];
  const preview = mode === "preview";
  const audio = useGiftAudio(data.music, !preview, MUSIC_CEILING);
  const fields = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    return parsed.success ? parsed.data : fieldsSchema.parse({});
  }, [data.fields]);
  const words = useMemo(() => wordsFor(fields, locale, data.recipientName), [fields, locale, data.recipientName]);
  const n = words.warnings.length;

  const [phase, setPhase] = useState<Phase>(preview ? "pressing" : "closed");
  const [presses, setPresses] = useState(preview ? n : 0);
  const [held, setHeld] = useState(false);
  /** Back from the letter: the lights are on again, the plate says DO NOT PRESS, and the button only clicks. */
  const [calm, setCalm] = useState(false);
  const [spoken, setSpoken] = useState(false);
  const [canRead, setCanRead] = useState(false);
  const [letter, setLetter] = useState(false);
  const [fading, setFading] = useState(false);
  const [decoded, setDecoded] = useState(false);
  const [run, setRun] = useState(0);
  const down = useRef<{ at: number; by: "pointer" | "key" | "tap"; id?: number; up?: boolean } | null>(null);
  /** The presses so far, read by handlers that run before the render that shows them. */
  const count = useRef(preview ? n : 0);
  const keep = useRef<HTMLImageElement[]>([]);
  const { after: later, clear } = useTimers();
  const muted = audio.muted;

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const root = useContainerSize(rootRef);
  const stage = useContainerSize(stageRef);
  const scale = stage.width / FRAME.w;
  const gapTop = root.ready && stage.ready && root.height - stage.height > 2;
  const gapSides = root.ready && stage.ready && root.width - stage.width > 2;

  // Every picture decoded up front and kept alive, so a press never waits on one. The desk shows once the first has decoded.
  useEffect(() => {
    let alive = true;
    const imgs = DESK_ART.map((url) => {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      return img;
    });
    keep.current = imgs;
    const first = imgs[FRAMES.indexOf(preview ? "alarm" : "closed")].decode();
    first.catch(() => undefined).then(() => alive && setDecoded(true));
    imgs.forEach((img) => img.decode?.().catch(() => undefined));
    const fallback = window.setTimeout(() => alive && setDecoded(true), 2500);
    return () => {
      alive = false;
      window.clearTimeout(fallback);
    };
  }, [preview]);

  const state = after(presses, n);
  const alarmOn = !preview && !calm && phase === "pressing" && state.alarm;
  // The alarm beeps quietly under everything while the lamps are red, and stops with the phase, with the mute and with the gift.
  useEffect(() => {
    if (alarmOn && !muted) startAlarm(false);
    else stopAlarm();
    return stopAlarm;
  }, [alarmOn, muted]);

  const liftCover = () => {
    if (phase !== "closed" || !decoded || preview) return;
    void audio.start();
    onEvent?.({ type: "started" });
    playCover(muted);
    setFading(true);
    setPhase("armed");
    later(reduce ? 50 : 340, () => setFading(false));
  };

  const goDark = () => {
    stopAlarm();
    playPowerDown(muted);
    count.current = n + 1;
    setPresses(n + 1);
    setHeld(false);
    setPhase("dark");
    onEvent?.({ type: "progress", pct: 50 });
    later(DARK_MS, () => setSpoken(true));
    later(DARK_MS + READ_MS, () => {
      setPhase("done");
      setCanRead(true);
    });
  };

  const pressDown = (by: "pointer" | "key" | "tap", id?: number) => {
    if (preview || down.current) return;
    const live = phase === "armed" || phase === "pressing";
    if (!calm && !live) return;
    if (!calm && after(count.current + 1, n).phase === "dark") {
      goDark();
      return;
    }
    down.current = { at: performance.now(), by, id };
    setHeld(true);
    playButton(muted);
  };

  const pressUp = (by: "pointer" | "key" | "tap") => {
    const d = down.current;
    if (!d || d.by !== by || d.up) return;
    // Held until it is let go: a second press cannot start before this one has changed the plate.
    d.up = true;
    const release = () => {
      down.current = null;
      setHeld(false);
      if (calm) return;
      const k = count.current + 1;
      count.current = k;
      setPresses(k);
      setPhase("pressing");
      onEvent?.({ type: "progress", pct: Math.round(10 + (35 * k) / n) });
      // The new words come in as the old ones finish dropping out: that is when the plate is struck.
      later(90, () => playStampPlate(muted));
    };
    const wait = HOLD_MS - (performance.now() - d.at);
    if (wait > 0) later(wait, release);
    else release();
  };

  const tapButton = () => {
    pressDown("tap");
    pressUp("tap");
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pressDown("pointer", e.pointerId);
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (down.current?.id !== undefined && down.current.id !== e.pointerId) return;
    pressUp("pointer");
  };
  const onKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) pressDown("key");
  };
  const onKeyUp = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    e.stopPropagation();
    pressUp("key");
  };

  // Enter or Space with nothing in particular focused does the next thing, the way a tap would.
  const next = useRef<() => void>(() => undefined);
  useEffect(() => {
    next.current = phase === "closed" ? liftCover : phase === "armed" || phase === "pressing" || calm ? tapButton : () => undefined;
  });
  useEffect(() => {
    if (preview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const t = e.target as HTMLElement | null;
      if (t && t !== document.body && t !== rootRef.current) return;
      if (letter || e.repeat) return;
      e.preventDefault();
      next.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview, letter]);

  const openLetter = () => {
    stopAlarm();
    setLetter(true);
    onEvent?.({ type: "progress", pct: 70 });
  };
  const backFromLetter = () => {
    setLetter(false);
    setCalm(true);
    setHeld(false);
    down.current = null;
  };
  const replay = () => {
    clear();
    stopAlarm();
    down.current = null;
    setPhase("closed");
    count.current = 0;
    setPresses(0);
    setHeld(false);
    setCalm(false);
    setSpoken(false);
    setCanRead(false);
    setLetter(false);
    setRun((r) => r + 1);
  };

  // What is showing.
  const dark = !calm && (phase === "dark" || phase === "done");
  const frame: FrameName = preview
    ? "alarm"
    : phase === "closed"
      ? "closed"
      : calm
        ? held
          ? "down"
          : "open"
        : dark
          ? "off"
          : held
            ? after(presses + 1, n).down
            : state.up;
  const plateText = preview ? (words.warnings[n - 1] ?? words.start) : calm || phase === "closed" || phase === "armed" ? words.start : dark ? (words.warnings[n - 1] ?? words.start) : (words.warnings[state.label] ?? words.start);
  const red = frame === "alarm" || frame === "alarm-down";
  const breathing = !preview && !reduce && !calm && (phase === "armed" || phase === "pressing") && !held;

  const rootStyle = { ...COVER_VARS, background: ROOM, color: DARK_INK, fontFamily: "var(--gift-font-body)" } as CSSProperties;
  const edgeMask = gapSides
    ? "linear-gradient(to right, transparent 0, #000 3.5%, #000 96.5%, transparent 100%)"
    : gapTop
      ? "linear-gradient(to bottom, transparent 0, rgba(0,0,0,.55) 4%, #000 10%, #000 100%)"
      : undefined;
  const hitBox = (b: readonly [number, number, number, number]): CSSProperties => ({ left: b[0], top: b[1], width: b[2], height: b[3] });
  const forName = s.for.replace("{name}", data.recipientName);

  return (
    <div ref={rootRef} className="absolute inset-0 overflow-hidden select-none" style={rootStyle} data-testid="do-not-press" data-phase={calm ? "calm" : phase} data-frame={frame} data-presses={presses}>
      {/* The desk past the picture's edges: the same picture, much bigger, blurred and dimmed, so no edge shows. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" style={{ opacity: decoded ? 1 : 0, transition: "opacity .6s ease" }}>
        <div className="absolute inset-[-12%]" style={{ filter: "blur(30px) brightness(.45)" }}>
          <img src={src(frame)} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 60%" }} />
        </div>
        <div className="absolute inset-0" style={{ background: "radial-gradient(80% 70% at 50% 60%, transparent 40%, rgba(6,5,7,.6))" }} />
        {gapSides ? (["left", "right"] as const).map((side) => <SideFill key={side} side={side} frame={frame} />) : null}
      </div>

      {/* The picture: always its full width, standing on the bottom of the screen; full height and centred on anything wider. */}
      <div
        ref={stageRef}
        className="absolute bottom-0 left-1/2 -translate-x-1/2"
        style={{ height: PIC_H, aspectRatio: `${FRAME.w} / ${FRAME.h}`, maskImage: edgeMask, WebkitMaskImage: edgeMask }}
      >
        <div
          className="absolute top-0 left-0"
          style={{ width: FRAME.w, height: FRAME.h, transformOrigin: "0 0", transform: `scale(${scale || 0.0001})`, opacity: decoded && stage.ready ? 1 : 0, transition: "opacity .5s ease" }}
        >
          {FRAMES.map((name) => (
            <img
              key={name}
              src={src(name)}
              alt=""
              aria-hidden="true"
              draggable={false}
              decoding="async"
              className="absolute inset-0 h-full w-full"
              style={{ opacity: frame === name ? 1 : 0, transition: fading && (name === "closed" || name === "open") ? "opacity .3s ease" : undefined }}
              data-frame={name}
            />
          ))}

          {/* The button breathing: after six seconds of nothing, a soft red light over it, once every six seconds. */}
          {breathing ? (
            <motion.span
              key={`breathe-${run}-${presses}`}
              aria-hidden="true"
              className="pointer-events-none absolute rounded-full"
              style={{ left: BUTTON[0] - 230, top: BUTTON[1] - 170, width: 460, height: 340, background: "radial-gradient(closest-side, rgba(255,60,50,.08), rgba(255,60,50,.04) 55%, transparent)", mixBlendMode: "screen" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ delay: 6, duration: 2.4, repeat: Infinity, repeatDelay: 3.6, ease: "easeInOut" }}
              data-testid="dnp-breathe"
            />
          ) : null}

          {/* The alarm: the red room pulsing with the beeps. Not with motion turned down. */}
          {red && !preview && !reduce ? (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ background: "radial-gradient(70% 45% at 50% 30%, rgba(255,40,30,.1), transparent 75%)", mixBlendMode: "screen" }}
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
            />
          ) : null}

          {/* The engraved plate's words, laid onto the plate in perspective. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 flex items-center justify-center"
            style={{ width: LABEL_BOX.w, height: LABEL_BOX.h, transformOrigin: "0 0", transform: rectToQuadCss(LABEL_BOX.w, LABEL_BOX.h, LABEL_QUAD), opacity: dark ? 0 : 1, transition: dark ? "none" : "opacity .3s ease" }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <PlateWords key={`${run}-${plateText}`} text={plateText} color={red ? ENGRAVED_RED : ENGRAVED} />
            </AnimatePresence>
          </div>

          {/* The tape's note, in the hand, turned with the tape. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 flex items-center justify-center overflow-hidden"
            style={{ width: TAPE_BOX.w, height: TAPE_BOX.h, transformOrigin: "0 0", transform: rectToQuadCss(TAPE_BOX.w, TAPE_BOX.h, TAPE_QUAD), opacity: dark ? 0 : red ? 0.85 : 0.92 }}
            data-testid="dnp-tape"
          >
            <span className="whitespace-nowrap" style={{ fontFamily: "var(--gift-font-hand)", fontSize: tapeSize(words.tape), lineHeight: 1, color: TAPE_INK }}>
              {words.tape}
            </span>
          </div>

          {!preview && phase === "closed" ? (
            <button type="button" aria-label={s.lift} onClick={liftCover} className="absolute cursor-pointer rounded-[48px] outline-none focus-visible:ring-[6px] focus-visible:ring-[rgba(243,230,210,.7)]" style={hitBox(COVER_HIT)} data-testid="dnp-cover" />
          ) : null}
          {!preview && (calm || phase === "armed" || phase === "pressing") ? (
            <button
              type="button"
              aria-label={s.button}
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onKeyDown={onKeyDown}
              onKeyUp={onKeyUp}
              onClick={(e) => {
                // A screen reader's activation arrives as a click with no pointer and no key before it.
                if (e.detail === 0 && !down.current) tapButton();
              }}
              onContextMenu={(e) => e.preventDefault()}
              className="absolute cursor-pointer rounded-[50%] outline-none focus-visible:ring-[6px] focus-visible:ring-[rgba(243,230,210,.6)]"
              style={{ ...hitBox(BUTTON_HIT.box), touchAction: "manipulation", WebkitTapHighlightColor: "transparent" }}
              data-testid="dnp-button"
            />
          ) : null}
        </div>
      </div>

      {/* What the plate says, for a screen reader, each time it changes. */}
      <p className="sr-only" aria-live="polite" data-testid="dnp-plate-live">
        {preview ? "" : plateText}
      </p>

      {/* Above the desk, in the dark: the prompt at the start, the last line after the lights go out, and the letter. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center justify-center px-[calc(6*var(--u))] text-center" style={{ height: `calc(100cqh - ${PIC_H} * ${1 - TOP_BAND})`, paddingTop: "calc(3*var(--u))" }}>
        <AnimatePresence mode="wait">
          {!preview && phase === "closed" && decoded ? (
            <motion.p
              key="lift"
              aria-live="polite"
              className="text-[max(13px,calc(3.4*var(--u)))] leading-none tracking-[0.28em]"
              style={{ color: "rgba(243,230,210,.86)", textShadow: "0 1px 10px rgba(0,0,0,.7)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ delay: 0.6, duration: 0.7 }}
              data-testid="dnp-hint"
            >
              {s.lift}
            </motion.p>
          ) : spoken ? (
            <Spoken key={`spoken-${run}`} line={words.final} forLine={forName} instant={calm || reduce} />
          ) : null}
        </AnimatePresence>
        {canRead ? (
          <motion.button
            type="button"
            onClick={openLetter}
            className="pointer-events-auto mt-[max(10px,calc(4*var(--u)))] rounded-full px-[max(18px,calc(5.5*var(--u)))] py-[max(9px,calc(2.2*var(--u)))] text-[max(13px,calc(3.2*var(--u)))] leading-none font-semibold tracking-[0.06em] outline-none focus-visible:ring-4 focus-visible:ring-white/70"
            style={{ background: "rgba(var(--gift-accent-rgb), .92)", color: "var(--gift-on-accent)", boxShadow: "0 calc(1*var(--u)) calc(5*var(--u)) rgba(0,0,0,.45)" }}
            initial={calm || reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
            data-testid="dnp-read"
          >
            {s.read}
          </motion.button>
        ) : null}
      </div>

      <AnimatePresence>
        {letter ? (
          <motion.div
            key={`letter-${run}`}
            className="absolute inset-0 z-30 overflow-hidden"
            style={{ background: ROOM }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, pointerEvents: "none" }}
            transition={{ duration: reduce ? 0.3 : 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <LetterBackdrop still={preview || reduce} />
            <Letter data={data} mode={mode} line={words.final} forLine={forName} s={s} still={preview || reduce} onBack={backFromLetter} onEvent={onEvent} onReact={onReact} onMakeOne={onMakeOne} onReplay={preview ? undefined : replay} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <SoundToggle audio={audio} locale={data.locale} />
    </div>
  );
}

/** The plate's words: capitals cut into the steel. The old ones drop out in 90 ms, the new come in over 140 ms with a 1 px settle. */
function PlateWords({ text, color }: { text: string; color: string }) {
  const fit = fitLabel(text);
  return (
    <motion.p
      className="m-0 text-center font-bold whitespace-nowrap uppercase"
      style={{ fontFamily: "var(--gift-font-body)", fontSize: fit.size, lineHeight: LABEL_LINE_HEIGHT, letterSpacing: "0.08em", color, textShadow: "0 1.5px 0 rgba(0,0,0,.6), 0 -0.5px 0 rgba(0,0,0,.35)" }}
      initial={{ opacity: 0, y: -2 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.14, ease: "easeOut" } }}
      exit={{ opacity: 0, transition: { duration: 0.09 } }}
      data-testid="dnp-plate"
    >
      {fit.lines.map((line, i) => (
        <span key={i} className="block">
          {line}
        </span>
      ))}
    </motion.p>
  );
}

/** The last line, in the dark: it fades up, serif italic, with "for Emma" small under it. */
function Spoken({ line, forLine, instant }: { line: string; forLine: string; instant: boolean }) {
  const shadow = "0 0 calc(4*var(--u)) rgba(0,0,0,.7)";
  return (
    <motion.div className="flex w-full max-w-[min(92cqw,640px)] flex-col items-center" exit={{ opacity: 0 }} data-testid="dnp-final">
      <motion.p
        className="m-0 line-clamp-3 leading-[1.18] text-balance italic [overflow-wrap:anywhere]"
        style={{ fontFamily: "var(--font-gift-display), Georgia, 'Times New Roman', serif", fontSize: line.length > 44 ? "max(19px, calc(6*var(--u)))" : "max(22px, calc(7.4*var(--u)))", color: DARK_INK, textShadow: shadow }}
        initial={instant ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6, ease: "easeOut" }}
      >
        {line}
      </motion.p>
      <motion.p
        className="m-0 mt-[max(6px,calc(2.2*var(--u)))] text-[max(11px,calc(2.8*var(--u)))] leading-none tracking-[0.3em]"
        style={{ color: "rgba(243,230,210,.7)", textShadow: shadow }}
        initial={instant ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 1.2 }}
      >
        {forLine}
      </motion.p>
    </motion.div>
  );
}

/** The picture's width on this screen. */
const PIC_W = `calc(${PIC_H} * ${FRAME.w} / ${FRAME.h})`;
/** How much of the picture's outer edge is stretched out to the side on a wide screen. */
const STRIP = 0.06;

/** Past the picture's side on a wide screen: its own outer strip, mirrored, stretched to the screen's edge and blurred, so the desk runs on. */
function SideFill({ side, frame }: { side: "left" | "right"; frame: FrameName }) {
  const fade = `linear-gradient(to ${side}, #000 28%, rgba(0,0,0,.6) 62%, transparent 96%)`;
  return (
    <div className="absolute bottom-0" style={{ [side]: 0, width: `calc(50% - ${PIC_W} / 2 + 80px)`, height: PIC_H, maskImage: fade, WebkitMaskImage: fade, maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat" }}>
      <div className="absolute inset-[-60px]" style={{ filter: "blur(34px) brightness(.5)", transform: "scaleX(-1)" }}>
        <div className="absolute inset-0" style={{ backgroundImage: `url(${src(frame)})`, backgroundSize: `${100 / STRIP}% 100%`, backgroundPosition: side === "left" ? "0 0" : "100% 0" }} />
      </div>
    </div>
  );
}

/** Behind the letter: the desk with the lights out, and a slow red glow from the button. */
function LetterBackdrop({ still }: { still: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <img src={src("off")} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 55%", filter: "blur(18px) brightness(.4)", transform: "scale(1.1)" }} />
      <motion.div
        className="absolute inset-0"
        style={{ background: "radial-gradient(60% 40% at 50% 62%, rgba(220,30,30,.22), transparent 70%)" }}
        initial={{ opacity: 0.5 }}
        animate={still ? { opacity: 0.7 } : { opacity: [0.45, 1, 0.45] }}
        transition={still ? { duration: 0.6 } : { duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(11,10,12,.55), rgba(11,10,12,.2) 40%, rgba(11,10,12,.65))" }} />
    </div>
  );
}

const THEME: NightTheme = {
  card: "#17130F",
  cardImage: "radial-gradient(120% 70% at 50% 110%, rgba(209,47,69,.12), transparent 60%)",
  ink: DARK_INK,
  soft: "rgba(236,190,170,.72)",
  accent: "#F07A6A",
  edge: "rgba(236,190,170,.14)",
  dark: true,
  label: "rgba(236,190,170,.7)",
  face: "serif",
};

/** The letter: the last line again, the words, the photos, the ending, and a way back to the button. */
function Letter({
  data,
  mode,
  line,
  forLine,
  s,
  still,
  onBack,
  onEvent,
  onReact,
  onMakeOne,
  onReplay,
}: {
  data: TemplateProps<DoNotPressFields>["data"];
  mode: TemplateProps["mode"];
  line: string;
  forLine: string;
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
            data-testid="dnp-back"
          >
            ← {s.back}
          </button>
          <p className="m-0 text-[calc(2.9*var(--u))] tracking-[0.3em]" style={{ color: "rgba(243,230,210,.7)" }}>
            {forLine}
          </p>
          <p className="m-0 line-clamp-3 leading-[1.18] text-balance italic [overflow-wrap:anywhere]" style={{ fontFamily: "var(--font-gift-display), Georgia, serif", fontSize: "calc(6*var(--u))", color: DARK_INK }}>
            {line}
          </p>
        </div>
      }
      photo={(slot) => <DeskPhoto slot={slot} />}
      onEvent={onEvent}
      onReact={onReact}
      onMakeOne={onMakeOne}
      onReplay={onReplay}
    />
  );
}

function DeskPhoto({ slot }: { slot: PhotoSlot }) {
  const { photo, open } = slot;
  return (
    <figure className="m-0">
      <button type="button" onClick={open} aria-label={photo.alt || photo.caption || "photo"} className="block w-full cursor-zoom-in text-left outline-none focus-visible:ring-4 focus-visible:ring-white/60">
        <div className="relative overflow-hidden rounded-[calc(2*var(--u))]" style={{ boxShadow: "0 0 0 1px rgba(236,190,170,.16), 0 calc(5*var(--u)) calc(10*var(--u)) rgba(0,0,0,.6)" }}>
          <img src={photo.url} alt="" loading="lazy" draggable={false} className="block aspect-[4/5] w-full object-cover" />
          <div aria-hidden="true" className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 120%, rgba(220,40,40,.2), transparent 60%)", mixBlendMode: "soft-light" }} />
        </div>
      </button>
      {photo.caption ? (
        <figcaption className="mt-[calc(2.4*var(--u))] text-center text-[calc(3.4*var(--u))] leading-snug italic" style={{ fontFamily: "var(--font-gift-display), Georgia, serif", color: "rgba(243,230,210,.8)" }}>
          {photo.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
