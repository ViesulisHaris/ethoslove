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
import { MUSIC_CEILING } from "../_shared/night/sound-math";
import { hashString } from "../_shared/random";
import { fieldsSchema, type TheAwardFields } from "./schema";
import { FRAME, src } from "./art-map";
import { rectToQuadCss, type Quad } from "./homography";
import {
  AWARD_ART,
  BRUSH,
  CLEAN_AT,
  CLOSE_PLAQUE,
  DUST_ASPECT,
  DUST_BOX,
  KEY_BANDS,
  PLAQUE_HIT,
  PLAQUE_IN_DUST,
  PLATE,
  PUSH_MS,
  WIDE_PLAQUE,
  bandInDust,
  closeOpacity,
  easeInOut,
  fitPlaque,
  moveAt,
  type Box,
  type PlaqueText,
} from "./scene";
import { dustGrid, strokePoints, wipeAt, wipeBand, wipedIn, type DustGrid } from "./wipe";
import { playApplause, playCrash, playRoll, playRub } from "./sounds";

const S = {
  en: {
    intro: "And the award goes to…",
    award: "Lifetime Achievement in Stealing the Blanket",
    drum: "tap for a drum roll",
    plaque: "tap the plaque",
    rub: "rub the plaque clean",
    awarded: "awarded to {name}",
    cheer: "{name}, everybody.",
    read: "read the speech",
    back: "back to the trophy",
    for: "for {name}",
    from: "a few words from {name}",
    photos: "the highlights",
  },
  es: {
    intro: "Y el premio es para…",
    award: "Premio a toda una vida robando la manta",
    drum: "toca para el redoble",
    plaque: "toca la placa",
    rub: "frota la placa",
    awarded: "otorgado a {name}",
    cheer: "Con todos ustedes: {name}.",
    read: "leer el discurso",
    back: "volver al trofeo",
    for: "para {name}",
    from: "unas palabras de {name}",
    photos: "los mejores momentos",
  },
};

/** The stage's warm white, the colour a spotlight makes of a programme. */
const STAGE_INK = "#F3E6D2";
const HALL = "#0D0708";
/** Engraved letters: dark in the brass, with a hair of light caught on their lower edge. */
const ENGRAVED = "#1A1108";
/** The picture's height on this screen: the full width of a phone, or the full height of anything wider. */
const PIC_H = `min(100cqh, calc(100cqw * ${FRAME.h} / ${FRAME.w}))`;
/** The drum roll, then the cymbal. */
const ROLL_MS = 1800;

/** Where the page's words stand on the picture, as heights in frame pixels. */
const AT = { intro: 250, drum: 402, plaque: 1222, cheer: 612, read: 1132 } as const;

type Phase = "dark" | "roll" | "lit" | "zoom" | "dust" | "clean" | "done";

const box = (b: Box): CSSProperties => ({ left: b[0], top: b[1], width: b[2], height: b[3] });
const name = (line: string, who: string) => line.replace("{name}", who);

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<TheAwardFields>) {
  const reduce = !!useReducedMotion();
  const s = S[data.locale] ?? S.en;
  const preview = mode === "preview";
  const audio = useGiftAudio(data.music, mode !== "preview", MUSIC_CEILING);
  const fields = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    return parsed.success ? parsed.data : fieldsSchema.parse({});
  }, [data.fields]);
  const intro = fields.intro.trim() || s.intro;
  const award = fields.award.trim() || s.award;
  const words = useMemo(() => fitPlaque(award, name(s.awarded, data.recipientName)), [award, s.awarded, data.recipientName]);
  const seed = useMemo(() => hashString(`${data.senderName}|${data.recipientName}|the-award`), [data.senderName, data.recipientName]);

  const [phase, setPhase] = useState<Phase>(preview ? "done" : "dark");
  const [push, setPushState] = useState(preview ? 1 : 0);
  const [letter, setLetter] = useState(false);
  /** Back from the letter, or the editor's still: the line and the button are already up. */
  const [settled, setSettled] = useState(preview);
  const [decoded, setDecoded] = useState(false);
  const [run, setRun] = useState(0);
  const pushRef = useRef(preview ? 1 : 0);
  const anim = useRef<number | null>(null);
  const keep = useRef<HTMLImageElement[]>([]);
  const mutedRef = useRef(false);
  const keyWipeRef = useRef<() => void>(() => undefined);
  const { after, clear } = useTimers();

  useEffect(() => {
    mutedRef.current = audio.muted;
  }, [audio.muted]);

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const root = useContainerSize(rootRef);
  const stage = useContainerSize(stageRef);
  const scale = stage.width / FRAME.w;
  const gapTop = root.ready && stage.ready && root.height - stage.height > 2;
  const gapSides = root.ready && stage.ready && root.width - stage.width > 2;

  // Every picture decoded up front and kept alive, so the push-in never waits on one. The stage shows once the dark one has decoded.
  useEffect(() => {
    let alive = true;
    const imgs = AWARD_ART.map((url) => {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      return img;
    });
    keep.current = imgs;
    imgs[0]
      .decode()
      .catch(() => undefined)
      .then(() => alive && setDecoded(true));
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
  const setPush = (v: number) => {
    pushRef.current = v;
    setPushState(v);
  };

  const drumRoll = () => {
    if (phase !== "dark" || !decoded) return;
    setPhase("roll");
    void audio.start();
    onEvent?.({ type: "started" });
    playRoll(mutedRef.current, seed, ROLL_MS / 1000);
    after(ROLL_MS, () => {
      playCrash(mutedRef.current, seed + 1);
      setPhase("lit");
      onEvent?.({ type: "progress", pct: 20 });
    });
  };

  const tapPlaque = () => {
    if (phase !== "lit") return;
    setPhase("zoom");
    onEvent?.({ type: "progress", pct: 35 });
    if (reduce) {
      // No camera move: the close shot fades in over the wide one.
      setPush(1);
      after(650, () => setPhase("dust"));
      return;
    }
    stop();
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / PUSH_MS);
      setPush(t);
      if (t < 1) anim.current = requestAnimationFrame(tick);
      else {
        anim.current = null;
        setPhase("dust");
      }
    };
    anim.current = requestAnimationFrame(tick);
  };

  const cleaned = () => {
    setPhase("clean");
    onEvent?.({ type: "progress", pct: 55 });
    playApplause(mutedRef.current, seed + 2, 2.5);
    after(reduce ? 900 : 1700, () => setPhase("done"));
  };

  // Enter or Space with nothing in particular focused does the next thing, the way a tap would.
  const next = useRef<() => void>(() => undefined);
  useEffect(() => {
    next.current = phase === "dark" ? drumRoll : phase === "lit" ? tapPlaque : phase === "dust" ? () => keyWipeRef.current() : () => undefined;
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
    setPush(0);
    setPhase("dark");
    setSettled(false);
    setLetter(false);
    setRun((r) => r + 1);
  };

  const lit = phase !== "dark";
  const close = phase === "zoom" || phase === "dust" || phase === "clean" || phase === "done";
  const wide = !close || phase === "zoom";
  const camera = reduce || !close ? { s: 1, tx: 0, ty: 0 } : moveAt(easeInOut(push));
  const closeShown = reduce ? (close ? 1 : 0) : close ? closeOpacity(push) : 0;
  const hint = phase === "dark" ? s.drum : phase === "lit" ? s.plaque : phase === "dust" ? s.rub : null;
  const cheer = phase === "clean" || phase === "done";

  const rootStyle = { ...COVER_VARS, background: HALL, color: STAGE_INK, fontFamily: "var(--gift-font-body)" } as CSSProperties;
  const edgeMask = gapSides
    ? "linear-gradient(to right, transparent 0, #000 3.5%, #000 96.5%, transparent 100%)"
    : gapTop
      ? "linear-gradient(to bottom, transparent 0, rgba(0,0,0,.55) 4%, #000 10%, #000 100%)"
      : undefined;
  const stageBox: CSSProperties = { height: PIC_H, aspectRatio: `${FRAME.w} / ${FRAME.h}` };

  return (
    <div ref={rootRef} className="absolute inset-0 overflow-hidden select-none" style={rootStyle} data-testid="the-award" data-phase={phase}>
      {/* The hall past the picture's edges: the same picture, much bigger, blurred and dimmed, so no edge shows. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" style={{ opacity: decoded ? 1 : 0, transition: "opacity .6s ease" }}>
        <div className="absolute inset-[-12%]" style={{ filter: "blur(28px) brightness(.45) saturate(1.05)" }}>
          <img src={src("dark")} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 40%" }} />
          <img src={src("lit")} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 40%", opacity: lit ? 1 : 0, transition: `opacity ${ROLL_MS}ms ease-in` }} />
          <img src={src("plaque")} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 40%", opacity: close ? 1 : 0, transition: "opacity .9s ease" }} />
        </div>
        <div className="absolute inset-0" style={{ background: "radial-gradient(80% 70% at 50% 55%, transparent 45%, rgba(8,4,5,.6))" }} />
        {gapSides ? (["left", "right"] as const).map((side) => <SideFill key={side} side={side} lit={lit} close={close} />) : null}
      </div>

      {/* The picture: always its full width, standing on the bottom of the screen; full height and centred on anything wider. */}
      <div ref={stageRef} className="absolute bottom-0 left-1/2 -translate-x-1/2 overflow-hidden" style={{ ...stageBox, maskImage: edgeMask, WebkitMaskImage: edgeMask }}>
        <div
          className="absolute top-0 left-0"
          style={{ width: FRAME.w, height: FRAME.h, transformOrigin: "0 0", transform: `scale(${scale || 0.0001})`, opacity: decoded && stage.ready ? 1 : 0, transition: "opacity .5s ease" }}
        >
          {/* The wide shot, on a dolly: pushed in on the plaque when they tap it. */}
          <div
            className="absolute inset-0"
            style={{ transformOrigin: "0 0", transform: `matrix(${camera.s}, 0, 0, ${camera.s}, ${camera.tx}, ${camera.ty})`, visibility: wide ? "visible" : "hidden" }}
            data-testid="award-wide"
          >
            <img src={src("dark")} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 h-full w-full" />
            <div key={`lit-${run}`} className="absolute inset-0" style={{ opacity: lit ? 1 : 0, transition: preview ? undefined : `opacity ${reduce ? 900 : ROLL_MS}ms ease-in` }}>
              <img src={src("lit")} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 h-full w-full" />
              <PlaqueWords quad={WIDE_PLAQUE} words={words} />
            </div>
            {phase === "lit" ? (
              <>
                <Glow at={[PLAQUE_HIT[0] + PLAQUE_HIT[2] / 2, PLAQUE_HIT[1] + PLAQUE_HIT[3] / 2]} size={PLAQUE_HIT[2] * 1.1} still={reduce} />
                <button
                  type="button"
                  aria-label={s.plaque}
                  onClick={tapPlaque}
                  className="absolute cursor-pointer rounded-[24px] outline-none focus-visible:ring-[6px] focus-visible:ring-[rgba(243,230,210,.7)]"
                  style={box(PLAQUE_HIT)}
                  data-testid="award-plaque"
                />
              </>
            ) : null}
          </div>

          {/* The close shot: the clean plaque with the words cut in it, and over it the dust a finger rubs away. */}
          {close ? (
            <div className="absolute inset-0" style={{ opacity: closeShown, transition: reduce ? "opacity .6s ease" : undefined }} data-testid="award-close">
              <img src={src("plaque")} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 h-full w-full" />
              <PlaqueWords quad={CLOSE_PLAQUE} words={words} testId="award-words" />
              {preview ? null : (
                <DustPane
                  key={`dust-${run}`}
                  label={s.rub}
                  active={phase === "dust"}
                  gone={phase === "clean" || phase === "done"}
                  keyWipeRef={keyWipeRef}
                  onRub={() => playRub(mutedRef.current, performance.now())}
                  onClean={cleaned}
                />
              )}
            </div>
          ) : null}

          {phase === "dark" ? (
            <button type="button" aria-label={s.drum} onClick={drumRoll} className="absolute inset-0 cursor-pointer outline-none focus-visible:ring-[6px] focus-visible:ring-inset focus-visible:ring-[rgba(243,230,210,.5)]" data-testid="award-drum" />
          ) : null}
        </div>
      </div>

      {/* The page's words, laid over the picture at its own heights but in the screen's sizes, so they stay readable on a small one. */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2" style={stageBox}>
        <AnimatePresence>
          {(phase === "dark" || phase === "roll") && decoded ? (
            <motion.p
              key={`intro-${run}`}
              className="absolute left-1/2 w-[min(88cqw,560px)] -translate-x-1/2 -translate-y-1/2 text-center leading-[1.15] text-balance italic [overflow-wrap:anywhere]"
              style={{ top: pct(AT.intro), fontFamily: "var(--gift-font-display)", fontSize: "max(22px, calc(7.2*var(--u)))", color: STAGE_INK, textShadow: "0 0 calc(4*var(--u)) rgba(0,0,0,.7), 0 1px 2px rgba(0,0,0,.6)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.5 } }}
              transition={{ delay: 0.3, duration: reduce ? 0.6 : 1.4 }}
              data-testid="award-intro"
            >
              {intro}
            </motion.p>
          ) : null}
        </AnimatePresence>
        <AnimatePresence mode="wait">
          {hint && decoded ? (
            <motion.p
              key={hint}
              aria-live="polite"
              className="absolute left-1/2 w-[min(88cqw,560px)] -translate-x-1/2 -translate-y-1/2 text-center text-[max(13px,calc(3.4*var(--u)))] leading-none tracking-[0.28em]"
              style={{ top: pct(phase === "dark" ? AT.drum : phase === "lit" ? AT.plaque : AT.read), color: "rgba(243,230,210,.88)", textShadow: "0 1px 10px rgba(0,0,0,.85)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.25 } }}
              transition={{ delay: phase === "dark" ? 1.2 : 0.4, duration: 0.7 }}
              data-testid="award-hint"
            >
              {hint}
            </motion.p>
          ) : null}
        </AnimatePresence>
        {cheer ? (
          <motion.p
            key={`cheer-${run}`}
            className="absolute left-1/2 w-[min(88cqw,560px)] -translate-x-1/2 -translate-y-1/2 text-center leading-[1.1] text-balance [overflow-wrap:anywhere]"
            style={{ top: pct(AT.cheer), fontFamily: "var(--gift-font-display)", fontSize: "max(20px, calc(6.4*var(--u)))", color: STAGE_INK, textShadow: "0 0 calc(3*var(--u)) rgba(0,0,0,.85), 0 1px 2px rgba(0,0,0,.7)" }}
            initial={settled ? false : reduce ? { opacity: 0 } : { opacity: 0, y: 10, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.35, duration: reduce ? 0.5 : 1.1, ease: [0.25, 0.1, 0.25, 1] }}
            data-testid="award-cheer"
          >
            {name(s.cheer, data.recipientName)}
          </motion.p>
        ) : null}
        {phase === "done" ? (
          <motion.button
            type="button"
            onClick={openLetter}
            className="pointer-events-auto absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full px-[max(18px,calc(5.5*var(--u)))] py-[max(9px,calc(2.4*var(--u)))] text-[max(13px,calc(3.3*var(--u)))] leading-none font-semibold tracking-[0.06em] whitespace-nowrap outline-none focus-visible:ring-4 focus-visible:ring-white/70"
            style={{ top: pct(AT.read), background: "rgba(var(--gift-accent-rgb), .94)", color: "var(--gift-on-accent)", boxShadow: "0 calc(1*var(--u)) calc(5*var(--u)) rgba(0,0,0,.5)" }}
            initial={settled || reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            data-testid="award-read"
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
            style={{ background: HALL }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.3 : 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* The stage, out of focus and dimmed behind the speech. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-[-10%]" style={{ filter: "blur(22px) brightness(.32) saturate(1.1)" }}>
              <img src={src("lit")} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 45%" }} />
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(120% 80% at 50% 0%, rgba(201,162,39,.08), transparent 60%)" }} />
            <Letter data={data} mode={mode} award={award} s={s} still={preview || reduce} onBack={() => setLetter(false)} onEvent={onEvent} onReact={onReact} onMakeOne={onMakeOne} onReplay={preview ? undefined : replay} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <SoundToggle audio={audio} locale={data.locale} />
    </div>
  );
}

/** A height on the picture, as a share of the stage's height. */
const pct = (y: number) => `${(y / FRAME.h) * 100}%`;

/** The award, engraved: drawn flat on the plate, then laid onto the plaque's four corners in the picture. */
function PlaqueWords({ quad, words, testId }: { quad: Quad; words: PlaqueText; testId?: string }) {
  const transform = useMemo(() => rectToQuadCss(PLATE.w, PLATE.h, quad), [quad]);
  const line: CSSProperties = { whiteSpace: "nowrap", paddingLeft: "0.06em", lineHeight: 1.12 };
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 flex flex-col items-center justify-center text-center"
      style={{ width: PLATE.w, height: PLATE.h, transformOrigin: "0 0", transform, color: ENGRAVED, fontFamily: "var(--gift-font-display)", letterSpacing: "0.06em", textShadow: "0 1px 0 rgba(255, 232, 180, 0.35)" }}
      data-testid={testId}
    >
      {words.lines.map((l, i) => (
        <div key={i} style={{ ...line, fontSize: words.size, fontWeight: 600 }} data-plaque-line="">
          {l}
        </div>
      ))}
      <div style={{ ...line, fontSize: words.nameSize, marginTop: words.size * 0.32, fontWeight: 500 }} data-plaque-line="">
        {words.name}
      </div>
    </div>
  );
}

/** One touch of the fingertip on the dust: a soft-edged round rubbed clean. */
function dab(ctx: CanvasRenderingContext2D, el: HTMLCanvasElement, p: { u: number; v: number }) {
  const r = BRUSH * el.width;
  const x = p.u * el.width;
  const y = p.v * el.height;
  const g = ctx.createRadialGradient(x, y, r * 0.35, x, y, r);
  g.addColorStop(0, "rgba(0,0,0,.95)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** One stroke from the keyboard: a band rubbed straight across, its edges soft. */
function band(ctx: CanvasRenderingContext2D, el: HTMLCanvasElement, v0: number, v1: number) {
  const soft = (v1 - v0) * 0.3 * el.height;
  const y0 = v0 * el.height - soft;
  const y1 = v1 * el.height + soft;
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  const edge = soft / (y1 - y0);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(edge * 1.6, "rgba(0,0,0,.95)");
  g.addColorStop(1 - edge * 1.6, "rgba(0,0,0,.95)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, el.width, y1 - y0);
}

type Stroke = { kind: "dab"; u: number; v: number } | { kind: "band"; v0: number; v1: number };

/**
 * The dust on the plaque: the dusty picture's plaque drawn into a canvas over the clean one, and every
 * stroke of the finger rubbing it away with a soft edge (the way the Frosted Window wipes its frost).
 * Only what the finger passes over goes: nothing clears by itself until most of the plaque is rubbed,
 * which is kept on a coarse grid; then the gift is told (`onClean`) and the rest fades.
 */
function DustPane({ label, active, gone, keyWipeRef, onRub, onClean }: { label: string; active: boolean; gone: boolean; keyWipeRef: { current: () => void }; onRub: () => void; onClean: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Stroke[]>([]);
  const grid = useRef<DustGrid>(dustGrid());
  const last = useRef<{ u: number; v: number } | null>(null);
  const bands = useRef(0);
  const done = useRef(false);

  // Draws the dust afresh at the canvas's size: the dusty plaque, and every stroke so far.
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const img = new Image();
    img.src = src("plaque-dusty");
    const paint = () => {
      const r = el.getBoundingClientRect();
      if (!r.width || !img.complete || !img.naturalWidth) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.max(1, Math.round(r.width * dpr));
      el.height = Math.max(1, Math.round(r.height * dpr));
      const ctx = el.getContext("2d");
      if (!ctx) return;
      ctx.globalCompositeOperation = "source-over";
      const k = img.naturalWidth / FRAME.w;
      ctx.drawImage(img, DUST_BOX[0] * k, DUST_BOX[1] * k, DUST_BOX[2] * k, DUST_BOX[3] * k, 0, 0, el.width, el.height);
      for (const st of strokes.current) {
        if (st.kind === "dab") dab(ctx, el, st);
        else band(ctx, el, st.v0, st.v1);
      }
      el.dataset.painted = "1";
    };
    img.onload = paint;
    if (img.complete) paint();
    const ro = new ResizeObserver(paint);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const check = () => {
    if (!done.current && wipedIn(grid.current, PLAQUE_IN_DUST) >= CLEAN_AT) {
      done.current = true;
      onClean();
    }
  };

  const at = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width) return null;
    return { u: (e.clientX - r.left) / r.width, v: (e.clientY - r.top) / r.height };
  };

  const rubTo = (p: { u: number; v: number }) => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    const pts = last.current ? strokePoints(last.current, p, BRUSH, DUST_ASPECT) : [p];
    last.current = p;
    for (const q of pts) {
      strokes.current.push({ kind: "dab", ...q });
      wipeAt(grid.current, q.u, q.v, BRUSH * 0.85, DUST_ASPECT);
      if (ctx && el) dab(ctx, el, q);
    }
    onRub();
    check();
  };

  const nextBand = () => {
    if (!active || bands.current >= KEY_BANDS.length) return;
    const [v0, v1] = bandInDust(KEY_BANDS[bands.current++]);
    strokes.current.push({ kind: "band", v0, v1 });
    wipeBand(grid.current, v0, v1);
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (ctx && el) band(ctx, el, v0, v1);
    onRub();
    check();
  };
  useEffect(() => {
    keyWipeRef.current = nextBand;
  });

  return (
    <canvas
      ref={canvas}
      // Only something to press while it can be rubbed: during the push-in and once it is clean it is just a picture.
      role={active ? "button" : undefined}
      aria-hidden={active ? undefined : true}
      tabIndex={active ? 0 : -1}
      aria-label={active ? label : undefined}
      onPointerDown={(e) => {
        if (!active) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        last.current = null;
        const p = at(e);
        if (p) rubTo(p);
      }}
      onPointerMove={(e) => {
        if (!active || !last.current) return;
        const p = at(e);
        if (p) rubTo(p);
      }}
      onPointerUp={() => (last.current = null)}
      onPointerCancel={() => (last.current = null)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          nextBand();
        }
      }}
      className="absolute cursor-grab touch-none outline-none focus-visible:ring-[6px] focus-visible:ring-[rgba(243,230,210,.6)]"
      style={{ ...box(DUST_BOX), opacity: gone ? 0 : 1, transition: "opacity .6s ease", pointerEvents: gone ? "none" : undefined }}
      data-testid="award-dust"
    />
  );
}

/** The picture's width on this screen. */
const PIC_W = `calc(${PIC_H} * ${FRAME.w} / ${FRAME.h})`;
/** How much of the picture's outer edge is stretched out to the side on a wide screen. */
const STRIP = 0.06;

/**
 * Past the picture's side on a wide screen: its own outer strip, mirrored, stretched out to the screen's edge and blurred,
 * so the curtain and the stage go on at the same height instead of stopping. (As the rose's.)
 */
function SideFill({ side, lit, close }: { side: "left" | "right"; lit: boolean; close: boolean }) {
  const layers: [string, boolean][] = [["dark", true], ["lit", lit], ["plaque", close]];
  const fade = `linear-gradient(to ${side}, #000 28%, rgba(0,0,0,.6) 62%, transparent 96%)`;
  return (
    <div className="absolute bottom-0" style={{ [side]: 0, width: `calc(50% - ${PIC_W} / 2 + 80px)`, height: PIC_H, maskImage: fade, WebkitMaskImage: fade, maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat" }}>
      <div className="absolute inset-[-60px]" style={{ filter: "blur(30px) brightness(.8)", transform: "scaleX(-1)" }}>
        {layers.map(([n, on]) => (
          <div
            key={n}
            className="absolute inset-0"
            style={{ backgroundImage: `url(${src(n)})`, backgroundSize: `${100 / STRIP}% 100%`, backgroundPosition: side === "left" ? "0 0" : "100% 0", opacity: on ? 1 : 0, transition: "opacity 1.3s ease" }}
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
      style={{ left: at[0] - size / 2, top: at[1] - size / 2, width: size, height: size, background: "radial-gradient(circle, rgba(255,222,150,.24), rgba(255,222,150,.08) 45%, transparent 70%)", mixBlendMode: "screen" }}
      initial={{ opacity: 0 }}
      animate={still ? { opacity: 0.8 } : { opacity: [0.25, 0.9, 0.25] }}
      transition={still ? { duration: 0.6 } : { duration: 2.6, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
    />
  );
}

const THEME: NightTheme = {
  card: "#1B1210",
  cardImage: "radial-gradient(120% 70% at 0% 100%, rgba(201,162,39,.1), transparent 60%)",
  ink: STAGE_INK,
  soft: "rgba(226,196,120,.78)",
  accent: "#E2C478",
  edge: "rgba(226,196,120,.16)",
  dark: true,
  label: "rgba(226,196,120,.72)",
  face: "serif",
};

/** The speech: the words, the photos, the ending, and a way back to the trophy. */
function Letter({
  data,
  mode,
  award,
  s,
  still,
  onBack,
  onEvent,
  onReact,
  onMakeOne,
  onReplay,
}: {
  data: TemplateProps<TheAwardFields>["data"];
  mode: TemplateProps["mode"];
  award: string;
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
      eyebrow={name(s.from, data.senderName)}
      gallery={s.photos}
      hero={
        <div className="flex flex-col items-center gap-[calc(3*var(--u))] text-center">
          <button
            type="button"
            onClick={onBack}
            className="rounded-full px-[calc(4*var(--u))] py-[calc(1.8*var(--u))] text-[calc(2.9*var(--u))] leading-none tracking-[0.18em] outline-none focus-visible:ring-4 focus-visible:ring-white/60"
            style={{ color: "var(--gift-accent-soft)", boxShadow: "inset 0 0 0 1px rgba(var(--gift-accent-rgb), .55)" }}
            data-testid="award-back"
          >
            ← {s.back}
          </button>
          <p className="text-[calc(2.9*var(--u))] leading-none tracking-[0.34em]" style={{ color: "rgba(226,196,120,.82)" }}>
            {name(s.for, data.recipientName)}
          </p>
          <p className="line-clamp-3 leading-[1.15] text-balance [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-display)", fontSize: "calc(6*var(--u))", color: STAGE_INK }}>
            {award}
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
        <div className="relative overflow-hidden rounded-[calc(2*var(--u))]" style={{ boxShadow: "0 0 0 1px rgba(226,196,120,.2), 0 calc(5*var(--u)) calc(10*var(--u)) rgba(0,0,0,.6)" }}>
          <img src={photo.url} alt="" loading="lazy" draggable={false} className="block aspect-[4/5] w-full object-cover" />
          <div aria-hidden="true" className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(255,214,140,.2), transparent 60%), radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(10,5,2,.45))", mixBlendMode: "soft-light" }} />
        </div>
      </button>
      {photo.caption ? (
        <figcaption className="mt-[calc(2.4*var(--u))] text-center text-[calc(3.4*var(--u))] leading-snug italic" style={{ fontFamily: "var(--gift-font-display)", color: "rgba(243,230,210,.8)" }}>
          {photo.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
