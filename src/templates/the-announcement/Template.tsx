"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { TemplateProps } from "../types";
import { useGiftAudio } from "../_shared/hooks/use-gift-audio";
import { useContainerSize } from "../_shared/hooks/use-container-size";
import { SoundToggle } from "../_shared/SoundToggle";
import { COVER_VARS } from "../_shared/cover-kit";
import { NightPage, type NightTheme, type PhotoSlot } from "../_shared/night/NightPage";
import { useTimers } from "../_shared/night/use-timers";
import { playTing } from "../_shared/night/sfx";
import { MUSIC_CEILING } from "../_shared/night/sound-math";
import { fieldsSchema, type AnnouncementFields } from "./schema";
import { FRAME, src } from "./art-map";
import { BLINK_BOX, BLINK_MS, CAT_HIT, STAGE_ART, WORDS_BOTTOM, blinkWaits, holdEase, linesOpacity, stepHold, wordsFor, type Box } from "./scene";
import { playCrash, startRoll } from "./sounds";

const S = {
  en: {
    next: "next line",
    hold: "hold to find out",
    tap: "tap to find out",
    cat: "the cat",
    read: "read the real message",
    back: "back to the stage",
    for: "for {name}",
    from: "the real message, from {name}",
    photos: "evidence",
  },
  es: {
    next: "siguiente frase",
    hold: "mantén pulsado para saberlo",
    tap: "toca para saberlo",
    cat: "el gato",
    read: "leer el mensaje de verdad",
    back: "volver al escenario",
    for: "para {name}",
    from: "el mensaje de verdad, de {name}",
    photos: "pruebas",
  },
};

/** Warm off-white, the colour a spotlight makes of a theatre programme. */
const INK = "#F3E6D2";
/** The kicker: smaller, upright, a shade of old brass. */
const KICKER = "#CDB89A";
const HOUSE = "#0B0507";
/** Serious type: the site's serif, whatever the sender picked for the rest. */
const SERIF = "var(--font-display), Georgia, 'Times New Roman', serif";
/** The picture's height on this screen: the full width of a phone, or the full height of anything wider. */
const PIC_H = `min(100cqh, calc(100cqw * ${FRAME.h} / ${FRAME.w}))`;
/** The pause before the first line, the wait for the next one if nobody taps, and the beats after the cymbal. */
const FIRST_LINE_MS = 900;
const NEXT_LINE_MS = 3200;
const BEATS = { fade: 900, punch: 1100, kicker: 1300, read: 1500 } as const;
const QUICK = { fade: 250, punch: 450, kicker: 500, read: 600 } as const;

type Phase = "lines" | "hold" | "rising" | "reveal" | "done";

const box = (b: Box): CSSProperties => ({ left: b[0], top: b[1], width: b[2], height: b[3] });

/**
 * The largest type (px) at which these lines, wrapped to `width`, fit in `height` with `reserve` px to spare.
 * Measured by a rough count of characters, the same on every render, so nothing jumps as lines appear.
 */
function fitType(lines: string[], width: number, height: number, most: number, least: number, gap: number) {
  for (let f = Math.round(most); f > least; f--) {
    const rows = lines.reduce((n, l) => n + Math.max(1, Math.ceil((l.length * 0.48 * f) / Math.max(1, width))), 0);
    if (rows * f * 1.2 + (lines.length - 1) * f * gap <= height) return f;
  }
  return least;
}

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<AnnouncementFields>) {
  const reduce = !!useReducedMotion();
  const s = S[data.locale] ?? S.en;
  const preview = mode === "preview";
  const audio = useGiftAudio(data.music, mode !== "preview", MUSIC_CEILING);
  const fields = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    return parsed.success ? parsed.data : fieldsSchema.parse({});
  }, [data.fields]);
  const words = useMemo(() => wordsFor(fields, data.locale, data.recipientName), [fields, data.locale, data.recipientName]);
  const waits = useMemo(() => blinkWaits(`${data.senderName}|${data.recipientName}`), [data.senderName, data.recipientName]);
  const total = words.buildup.length;

  const [phase, setPhase] = useState<Phase>(preview ? "done" : "lines");
  const [shown, setShown] = useState(0);
  const [progress, setProgressState] = useState(preview ? 1 : 0);
  const [catOn, setCatOn] = useState(preview);
  const [punch, setPunch] = useState(preview);
  const [kicker, setKicker] = useState(preview);
  const [canRead, setCanRead] = useState(preview);
  const [letter, setLetter] = useState(false);
  /** Back from the letter, or the editor's still: everything is already up. */
  const [settled, setSettled] = useState(preview);
  const [blink, setBlink] = useState(false);
  const [decoded, setDecoded] = useState(false);
  const [run, setRun] = useState(0);

  const progressRef = useRef(preview ? 1 : 0);
  const holding = useRef(false);
  const anim = useRef<number | null>(null);
  const stopRoll = useRef<(() => void) | null>(null);
  const started = useRef(false);
  const mutedRef = useRef(audio.muted);
  const keep = useRef<HTMLImageElement[]>([]);
  const { after, clear } = useTimers();

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pressRef = useRef<HTMLButtonElement>(null);
  const root = useContainerSize(rootRef);
  const stage = useContainerSize(stageRef);
  const scale = stage.width / FRAME.w;
  const gapTop = root.ready && stage.ready && root.height - stage.height > 2;
  const gapSides = root.ready && stage.ready && root.width - stage.width > 2;

  useEffect(() => {
    mutedRef.current = audio.muted;
  }, [audio.muted]);

  // Every picture decoded up front and kept alive, so the cross-fades never wait on one. The stage shows once the dark one has decoded.
  useEffect(() => {
    let alive = true;
    const imgs = STAGE_ART.map((url) => {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      return img;
    });
    keep.current = imgs;
    const dark = imgs[0].decode();
    dark.catch(() => undefined).then(() => alive && setDecoded(true));
    imgs.slice(1).forEach((img) => img.decode?.().catch(() => undefined));
    const fallback = window.setTimeout(() => alive && setDecoded(true), 2500);
    return () => {
      alive = false;
      window.clearTimeout(fallback);
    };
  }, []);

  const setProgress = (v: number) => {
    progressRef.current = v;
    setProgressState(v);
  };
  const halt = useCallback(() => {
    if (anim.current !== null) cancelAnimationFrame(anim.current);
    anim.current = null;
    stopRoll.current?.();
    stopRoll.current = null;
    holding.current = false;
  }, []);
  useEffect(() => halt, [halt]);

  const begin = () => {
    if (started.current) return;
    started.current = true;
    void audio.start();
    onEvent?.({ type: "started" });
  };

  /** The next line, or once they are all up, the hold. */
  const advance = () => {
    if (phase !== "lines" || !decoded) return;
    if (shown < total) {
      setShown(shown + 1);
      playTing(mutedRef.current, shown, 0.4);
      return;
    }
    setPhase("hold");
    onEvent?.({ type: "progress", pct: 30 });
  };

  // Nobody tapping: the next line comes by itself, and after the last one the prompt.
  const auto = useRef(advance);
  useEffect(() => {
    auto.current = advance;
  });
  useEffect(() => {
    if (preview || phase !== "lines" || !decoded) return;
    const id = window.setTimeout(() => auto.current(), shown === 0 ? FIRST_LINE_MS : shown >= total ? NEXT_LINE_MS * 0.6 : NEXT_LINE_MS);
    return () => window.clearTimeout(id);
  }, [preview, phase, shown, decoded, total]);

  const reveal = (quick: boolean) => {
    halt();
    setProgress(1);
    setPhase("reveal");
    setCatOn(true);
    playCrash(mutedRef.current);
    onEvent?.({ type: "progress", pct: 60 });
    const b = quick ? QUICK : BEATS;
    after(b.fade + b.punch, () => setPunch(true));
    after(b.fade + b.punch + b.kicker, () => setKicker(true));
    after(b.fade + b.punch + b.kicker + b.read, () => {
      setCanRead(true);
      setPhase("done");
    });
  };

  const tick = (last: number) => (now: number) => {
    // Real time, however few frames the phone draws: a finger down for HOLD_MS is the whole hold, even
    // on a screen that manages two frames a second (a frame was capped at 250 ms, and the hold took 15 s).
    const p = stepHold(progressRef.current, now - last, holding.current);
    setProgress(p);
    if (p >= 1) {
      anim.current = null;
      reveal(false);
      return;
    }
    if (p <= 0 && !holding.current) {
      anim.current = null;
      setPhase("hold");
      return;
    }
    anim.current = requestAnimationFrame(tick(now));
  };

  const press = () => {
    if (phase !== "hold" && phase !== "rising") return;
    begin();
    if (reduce) {
      reveal(true);
      return;
    }
    holding.current = true;
    setPhase("rising");
    stopRoll.current ??= startRoll(() => progressRef.current, () => mutedRef.current);
    if (anim.current === null) {
      const t0 = performance.now();
      anim.current = requestAnimationFrame(tick(t0));
    }
  };
  const release = () => {
    if (!holding.current) return;
    holding.current = false;
    stopRoll.current?.();
    stopRoll.current = null;
  };

  const onDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (phase !== "hold" && phase !== "rising") return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    press();
  };
  const onTap = () => {
    if (phase === "lines") {
      begin();
      advance();
    }
  };

  // Enter or Space with nothing in particular focused (or the stage itself) does what a tap would; held, it is the hold.
  const keys = useRef<{ down: (e: KeyboardEvent) => void; up: () => void }>({ down: () => undefined, up: () => undefined });
  useEffect(() => {
    keys.current.down = (e) => {
      if (e.repeat) return;
      if (phase === "lines") {
        begin();
        advance();
      } else press();
    };
    keys.current.up = () => release();
  });
  useEffect(() => {
    if (preview) return;
    const mine = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return false;
      const t = e.target as HTMLElement | null;
      return !t || t === document.body || t === rootRef.current || t === pressRef.current;
    };
    const down = (e: KeyboardEvent) => {
      if (letter || !mine(e)) return;
      e.preventDefault();
      keys.current.down(e);
    };
    const up = (e: KeyboardEvent) => {
      if (!mine(e)) return;
      e.preventDefault();
      keys.current.up();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [preview, letter]);

  // The cat blinks now and then, on its own clock: only the eyes change.
  useEffect(() => {
    if (preview || reduce || phase !== "done" || letter) return;
    let k = 0;
    let id = 0;
    const next = () => {
      id = window.setTimeout(() => {
        setBlink(true);
        id = window.setTimeout(() => {
          setBlink(false);
          k++;
          next();
        }, BLINK_MS);
      }, waits[k % waits.length]);
    };
    next();
    return () => window.clearTimeout(id);
  }, [preview, reduce, phase, letter, waits]);
  const blinkOnce = () => {
    if (phase !== "done" || reduce) return;
    setBlink(true);
    after(BLINK_MS, () => setBlink(false));
  };

  const openLetter = () => {
    setLetter(true);
    setSettled(true);
    setBlink(false);
    onEvent?.({ type: "progress", pct: 70 });
  };
  const replay = () => {
    clear();
    halt();
    setProgress(0);
    setShown(0);
    setPhase("lines");
    setCatOn(false);
    setPunch(false);
    setKicker(false);
    setCanRead(false);
    setSettled(false);
    setLetter(false);
    setBlink(false);
    setRun((r) => r + 1);
  };

  const revealed = phase === "reveal" || phase === "done";
  const lit = reduce ? 0 : revealed ? 1 : holdEase(progress);
  const fadeMs = preview || settled ? 0 : reduce ? QUICK.fade : BEATS.fade;

  // The type, sized so every line fits the curtain above the cat on this screen.
  const u = Math.min(root.width / 100, (root.height * 0.6) / 100) || 4;
  const picH = stage.height || Math.min(root.height, (root.width * FRAME.h) / FRAME.w);
  const areaH = Math.max(80, root.height - picH * (1 - WORDS_BOTTOM));
  const textW = Math.min(root.width * 0.86, 620);
  const most = Math.min(40, Math.max(20, u * 7.6));
  const promptH = Math.max(13, u * 3.2) * 2.6;
  const lineSize = fitType(words.buildup, textW, areaH - promptH - Math.max(14, u * 4), most, 13, 0.4);
  const punchSize = fitType([words.punchline], textW, (areaH - Math.max(14, u * 4)) * 0.34, most * 1.25, 16, 0);
  const kickerSize = Math.max(13, Math.min(punchSize * 0.5, fitType([words.kicker], textW, (areaH - Math.max(14, u * 4)) * 0.22, most * 0.62, 13, 0)));

  const rootStyle = { ...COVER_VARS, background: HOUSE, color: INK, fontFamily: "var(--gift-font-body)" } as CSSProperties;
  const edgeMask = gapSides
    ? "linear-gradient(to right, transparent 0, #000 14%, #000 86%, transparent 100%)"
    : gapTop
      ? "linear-gradient(to bottom, transparent 0, rgba(0,0,0,.55) 4%, #000 10%, #000 100%)"
      : undefined;
  const shadow = "0 0 calc(4*var(--u)) rgba(0,0,0,.7), 0 calc(.4*var(--u)) calc(1.4*var(--u)) rgba(0,0,0,.6)";
  const pressable = phase === "lines" || phase === "hold" || phase === "rising";

  return (
    <div
      ref={rootRef}
      className="absolute inset-0 overflow-hidden select-none"
      style={{ ...rootStyle, WebkitTouchCallout: "none" } as CSSProperties}
      data-testid="the-announcement"
      data-phase={phase}
      data-progress={progress.toFixed(2)}
    >
      {/* The theatre past the picture's edges: the same picture, much bigger, blurred and dimmed, so no edge shows. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" style={{ opacity: decoded ? 1 : 0, transition: "opacity .6s ease" }}>
        <div className="absolute inset-[-12%]" style={{ filter: "blur(30px) brightness(.45)" }}>
          <img src={src("dark")} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 30%" }} />
          <img src={src("empty")} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 30%", opacity: lit }} />
          <img src={src("cat")} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 30%", opacity: catOn ? 1 : 0, transition: `opacity ${fadeMs}ms ease` }} />
        </div>
        <div className="absolute inset-0" style={{ background: "radial-gradient(80% 70% at 50% 60%, transparent 45%, rgba(8,3,5,.6))" }} />
        {gapSides ? (["left", "right"] as const).map((side) => <SideFill key={side} side={side} lit={lit} cat={catOn} fadeMs={fadeMs} />) : null}
      </div>

      {/* The stage: always its full width, standing on the bottom of the screen; full height and centred on anything wider. */}
      <div
        ref={stageRef}
        className="absolute bottom-0 left-1/2 -translate-x-1/2"
        style={{ height: PIC_H, aspectRatio: `${FRAME.w} / ${FRAME.h}`, maskImage: edgeMask, WebkitMaskImage: edgeMask }}
      >
        <div
          className="absolute top-0 left-0"
          style={{ width: FRAME.w, height: FRAME.h, transformOrigin: "0 0", transform: `scale(${scale || 0.0001})`, opacity: decoded && stage.ready ? 1 : 0, transition: "opacity .5s ease" }}
        >
          <img src={src("dark")} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 h-full w-full" />
          {reduce ? null : <img src={src("empty")} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 h-full w-full" style={{ opacity: lit }} data-frame="empty" />}
          <img
            src={src("cat")}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute inset-0 h-full w-full"
            style={{ opacity: catOn ? 1 : 0, transition: `opacity ${fadeMs}ms ease` }}
            data-frame="cat"
            data-on={catOn ? "1" : "0"}
          />
          {/* The blink: the eyes-shut picture, only inside a soft box round the eyes. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute overflow-hidden"
            style={{
              ...box(BLINK_BOX),
              visibility: blink && catOn ? "visible" : "hidden",
              maskImage: "radial-gradient(closest-side, #000 72%, transparent)",
              WebkitMaskImage: "radial-gradient(closest-side, #000 72%, transparent)",
            }}
            data-blink={blink && catOn ? "1" : "0"}
          >
            <img src={src("blink")} alt="" draggable={false} className="absolute max-w-none" style={{ left: -BLINK_BOX[0], top: -BLINK_BOX[1], width: FRAME.w, height: FRAME.h }} />
          </div>
          {phase === "done" && !letter ? (
            <button type="button" aria-label={s.cat} onClick={blinkOnce} className="absolute cursor-pointer rounded-[80px] outline-none focus-visible:ring-[6px] focus-visible:ring-[rgba(243,230,210,.6)]" style={box(CAT_HIT)} data-testid="ann-cat" />
          ) : null}
        </div>
      </div>

      {/* Tap for the next line; press and hold to find out. The whole stage is the button. */}
      {pressable && decoded ? (
        <button
          ref={pressRef}
          type="button"
          aria-label={phase === "lines" ? s.next : reduce ? s.tap : s.hold}
          onClick={onTap}
          onPointerDown={onDown}
          onPointerUp={release}
          onPointerCancel={release}
          onLostPointerCapture={release}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e: ReactKeyboardEvent) => (e.key === "Enter" || e.key === " ") && e.preventDefault()}
          className="absolute inset-0 z-10 cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[rgba(243,230,210,.35)]"
          style={{ touchAction: "none", WebkitTapHighlightColor: "transparent" }}
          data-testid="ann-press"
        />
      ) : null}

      {/* The words, on the dark curtain above the cat, never over it. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center justify-center px-[calc(6*var(--u))] text-center"
        style={{ height: areaH, paddingTop: "max(10px, calc(3*var(--u)))" }}
        data-testid="ann-words"
      >
        {revealed ? (
          <div key={`end-${run}`} className="flex w-full flex-col items-center" style={{ maxWidth: textW }}>
            {punch ? (
              <motion.p
                className="leading-[1.1] text-balance italic [overflow-wrap:anywhere]"
                style={{ fontFamily: SERIF, fontSize: punchSize, color: INK, textShadow: shadow }}
                initial={settled ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: reduce ? 0.3 : 0.9 }}
                data-testid="ann-punchline"
              >
                {words.punchline}
              </motion.p>
            ) : null}
            {kicker ? (
              <motion.p
                className="mt-[max(6px,calc(2.2*var(--u)))] leading-[1.25] text-balance [overflow-wrap:anywhere]"
                style={{ fontFamily: SERIF, fontSize: kickerSize, color: KICKER, textShadow: shadow, letterSpacing: "0.02em" }}
                initial={settled ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: reduce ? 0.3 : 0.8 }}
                data-testid="ann-kicker"
              >
                {words.kicker}
              </motion.p>
            ) : null}
            {canRead && !letter ? (
              <motion.button
                type="button"
                onClick={openLetter}
                className="pointer-events-auto mt-[max(10px,calc(4.5*var(--u)))] rounded-full px-[max(18px,calc(5.5*var(--u)))] py-[max(9px,calc(2.4*var(--u)))] text-[max(13px,calc(3.3*var(--u)))] leading-none font-semibold tracking-[0.06em] outline-none focus-visible:ring-4 focus-visible:ring-white/70"
                style={{ background: "rgba(var(--gift-accent-rgb), .92)", color: "var(--gift-on-accent)", boxShadow: "0 calc(1*var(--u)) calc(5*var(--u)) rgba(0,0,0,.45)" }}
                initial={settled || reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9 }}
                data-testid="ann-read"
              >
                {s.read}
              </motion.button>
            ) : null}
          </div>
        ) : (
          <div key={`lines-${run}`} className="flex w-full flex-col items-center" style={{ maxWidth: textW, opacity: linesOpacity(progress), paddingBottom: promptH }}>
            {words.buildup.map((line, i) => (
              <motion.p
                key={i}
                className="leading-[1.2] text-balance italic [overflow-wrap:anywhere]"
                style={{ fontFamily: SERIF, fontSize: lineSize, color: INK, textShadow: shadow, marginTop: i ? lineSize * 0.4 : 0, visibility: i < shown ? "visible" : "hidden" }}
                initial={false}
                animate={{ opacity: i >= shown ? 0 : i < shown - 1 ? 0.6 : 1 }}
                transition={{ duration: i === shown - 1 && !reduce ? 1.6 : 0.6, ease: [0.25, 0.1, 0.25, 1] }}
                data-testid="ann-line"
                data-shown={i < shown ? "1" : "0"}
              >
                {line}
              </motion.p>
            ))}
          </div>
        )}
        <AnimatePresence>
          {phase === "hold" || phase === "rising" ? (
            <motion.p
              key="hint"
              aria-live="polite"
              className="absolute inset-x-0 text-[max(12px,calc(3.1*var(--u)))] leading-none tracking-[0.3em]"
              style={{ bottom: Math.max(8, u * 2.4), color: "rgba(243,230,210,.82)", textShadow: "0 1px 10px rgba(0,0,0,.8)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: Math.max(0, 1 - progress * 2.2) }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: phase === "hold" && progress === 0 ? 0.9 : 0.1 }}
              data-testid="ann-hint"
            >
              {reduce ? s.tap : s.hold}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {letter ? (
          <motion.div
            key={`letter-${run}`}
            className="absolute inset-0 z-30 overflow-hidden"
            style={{ background: HOUSE }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.3 : 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* The stage behind the letter: the empty cushion in the spotlight, blurred and dimmed. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-[-10%]" style={{ filter: "blur(26px) brightness(.6) saturate(1.05)" }}>
              <img src={src("empty")} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 55%" }} />
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(120% 80% at 50% 0%, rgba(11,5,7,.1), rgba(11,5,7,.62) 75%)" }} />
            <Letter data={data} mode={mode} punchline={words.punchline} s={s} still={preview || reduce} onBack={() => setLetter(false)} onEvent={onEvent} onReact={onReact} onMakeOne={onMakeOne} onReplay={preview ? undefined : replay} />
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
 * so the curtain goes on at the same height instead of stopping.
 */
function SideFill({ side, lit, cat, fadeMs }: { side: "left" | "right"; lit: number; cat: boolean; fadeMs: number }) {
  const layers: [string, number, boolean][] = [["dark", 1, false], ["empty", lit, false], ["cat", cat ? 1 : 0, true]];
  const fade = `linear-gradient(to ${side}, #000 30%, rgba(0,0,0,.6) 64%, transparent 96%)`;
  return (
    <div className="absolute bottom-0" style={{ [side]: 0, width: `calc(50% - ${PIC_W} / 2 + 80px)`, height: PIC_H, maskImage: fade, WebkitMaskImage: fade, maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat" }}>
      <div className="absolute inset-[-60px]" style={{ filter: "blur(30px) brightness(1)", transform: "scaleX(-1)" }}>
        {layers.map(([name, on, timed]) => (
          <div
            key={name}
            className="absolute inset-0"
            style={{ backgroundImage: `url(${src(name)})`, backgroundSize: `${100 / STRIP}% 100%`, backgroundPosition: side === "left" ? "0 0" : "100% 0", opacity: on, transition: timed ? `opacity ${fadeMs}ms ease` : undefined }}
          />
        ))}
      </div>
    </div>
  );
}

const THEME: NightTheme = {
  card: "#1C0E12",
  cardImage: "radial-gradient(120% 70% at 50% 0%, rgba(209,47,69,.10), transparent 60%)",
  ink: INK,
  soft: "rgba(205,184,154,.8)",
  accent: "#E8C48A",
  edge: "rgba(205,184,154,.16)",
  dark: true,
  label: "rgba(205,184,154,.72)",
  face: "serif",
};

/** The real message: the words, the photos, the ending, and a way back to the stage. */
function Letter({
  data,
  mode,
  punchline,
  s,
  still,
  onBack,
  onEvent,
  onReact,
  onMakeOne,
  onReplay,
}: {
  data: TemplateProps<AnnouncementFields>["data"];
  mode: TemplateProps["mode"];
  punchline: string;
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
            data-testid="ann-back"
          >
            ← {s.back}
          </button>
          <p className="text-[calc(3*var(--u))] tracking-[0.3em]" style={{ color: KICKER }}>
            {s.for.replace("{name}", data.recipientName)}
          </p>
          <p className="line-clamp-2 leading-[1.15] text-balance italic [overflow-wrap:anywhere]" style={{ fontFamily: SERIF, fontSize: "calc(6.4*var(--u))", color: INK }}>
            {punchline}
          </p>
        </div>
      }
      photo={(slot) => <StagePhoto slot={slot} />}
      onEvent={onEvent}
      onReact={onReact}
      onMakeOne={onMakeOne}
      onReplay={onReplay}
    />
  );
}

function StagePhoto({ slot }: { slot: PhotoSlot }) {
  const { photo, open } = slot;
  return (
    <figure className="m-0">
      <button type="button" onClick={open} aria-label={photo.alt || photo.caption || "photo"} className="block w-full cursor-zoom-in text-left outline-none focus-visible:ring-4 focus-visible:ring-white/60">
        <div className="relative overflow-hidden rounded-[calc(2*var(--u))]" style={{ boxShadow: "0 0 0 1px rgba(205,184,154,.18), 0 calc(5*var(--u)) calc(10*var(--u)) rgba(0,0,0,.6)" }}>
          <img src={photo.url} alt="" loading="lazy" draggable={false} className="block aspect-[4/5] w-full object-cover" style={{ filter: "saturate(.94)" }} />
          <div aria-hidden="true" className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(255,220,170,.18), transparent 60%), radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(10,3,5,.45))", mixBlendMode: "soft-light" }} />
        </div>
      </button>
      {photo.caption ? (
        <figcaption className="mt-[calc(2.4*var(--u))] text-center text-[calc(3.4*var(--u))] leading-snug italic" style={{ fontFamily: SERIF, color: "rgba(243,230,210,.8)" }}>
          {photo.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
