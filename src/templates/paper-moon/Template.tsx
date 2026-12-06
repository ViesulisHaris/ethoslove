"use client";
/* eslint-disable @next/next/no-img-element */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { parseRichText } from "@/lib/gift/rich-text";
import type { TemplateProps } from "../types";
import { useGiftStrings } from "../_shared/i18n";
import { useGiftAudio } from "../_shared/hooks/use-gift-audio";
import { MessageBody } from "../_shared/MessageBody";
import { Countdown } from "../_shared/Countdown";
import { SurpriseReveal } from "../_shared/SurpriseReveal";
import { EndScreen } from "../_shared/EndScreen";
import { SoundToggle } from "../_shared/SoundToggle";
import { hashString, mulberry32 } from "../_shared/random";
import { PAPER_GRAIN } from "../_shared/cover-kit";
import { fieldsSchema, type PaperMoonFields } from "./schema";
import { ARCH, BOXES, FRAME, src, type PaperMoonLook } from "./art-map";
import { bob, metresAt, placeFigure, startFor, type Figures, type Side } from "./geometry";

const S = {
  en: {
    pull: "pull the tab",
    tab: "Pull the paper tab",
    line: "to the moon and back",
    read: "read the letter",
    back: "back to the picture",
  },
  es: {
    pull: "tira de la pestaña",
    tab: "Tira de la pestaña de papel",
    line: "hasta la luna y de vuelta",
    read: "leer la carta",
    back: "volver al cuadro",
  },
};

/** Ink for words written on the cream mat, one per evening. */
const INK: Record<PaperMoonLook, string> = {
  crimson: "#5B1F2A",
  midnight: "#26304F",
  blush: "#5E2A3C",
};
/** The letter's paper, a shade lighter than the mat. */
const SHEET = "#FBF6EC";
const HAND = "var(--gift-font-hand)";

/** Layers that light up with the moon, back to front, split around the figures. */
const BEHIND = ["sky", "moon", "clouds", "far2", "far1", "hill"] as const;
const LIT = [...BEHIND, "fg"] as const;
/** How far a full pull moves the tab, as a share of the frame's width. */
const TRAVEL = 0.22;
/** Past this the pull locks and the rest plays by itself. */
const LOCK = 0.97;
/** How far up the hearts hang before they come down, as a share of the frame's height (behind the mat's top). */
const HEARTS_UP = 0.42;

export const readFields = (fields: unknown): PaperMoonFields => {
  const parsed = fieldsSchema.safeParse(fields);
  return parsed.success ? parsed.data : fieldsSchema.parse({});
};

/** The pictures the gift opens on, fetched behind the loading screen. The lit layers follow while the two are apart. */
export function artFor(look: PaperMoonLook): string[] {
  return [...LIT.map((l) => `${l}-off`), "him", "her", "hearts", "mat", "tab"].map((l) =>
    src(look, l),
  );
}

const pct = (n: number) => `${(n * 100).toFixed(3)}%`;
const boxStyle = ([l, t, w, h]: readonly number[]): CSSProperties => ({
  position: "absolute",
  left: pct(l),
  top: pct(t),
  width: pct(w),
  height: pct(h),
});
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/*
 * The stage keeps the frame's shape (810 × 1440) and fits whole in the gift. --s is a hundredth of
 * its width. On a phone the mat's cream runs on past it to the edges; on a wide screen it hangs on a
 * dim wall as a framed picture.
 */
const RATIO = FRAME.w / FRAME.h;
const CSS = `
.pm-root{--fw:min(100cqw,calc(100cqh*${RATIO}));background:linear-gradient(to bottom,#ECE4D5 0%,#E9E0CE 30%,#DED3BF 70%,#D8CCB6 100%)}
.pm-stage{position:absolute;left:50%;top:50%;width:var(--fw);height:calc(var(--fw)/${RATIO});transform:translate(-50%,-50%);--s:calc(var(--fw)/100)}
.pm-wall,.pm-frame{display:none}
.pm-cream{display:block}
.pm-letter-bg{background:linear-gradient(to bottom,#ECE4D5,#DED3BF)}
@container (min-aspect-ratio: 7/10){
  .pm-root{--fw:min(74cqw,calc(89cqh*${RATIO}));background:#2a211d}
  .pm-wall,.pm-frame{display:block}
  .pm-cream{display:none}
  .pm-letter-bg{background:radial-gradient(90% 80% at 50% 30%,#4a3a31 0%,#2d2420 60%,#1d1714 100%)}
}
@keyframes pm-sway{from{transform:rotate(-.6deg)}to{transform:rotate(.6deg)}}
@keyframes pm-nudge{0%,62%,100%{transform:translateX(0)}70%{transform:translateX(9%)}78%{transform:translateX(2%)}84%{transform:translateX(6%)}}
@media (prefers-reduced-motion: reduce){.pm-sway,.pm-nudge{animation:none!important}}
`;

/** Words that appear the way a pen writes them: left to right. */
function Written({
  at,
  dur = 0.9,
  instant,
  children,
  className,
  style,
}: {
  at: number;
  dur?: number;
  instant: boolean;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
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

type Phase = "apart" | "met" | "letter";

export function Template({
  data,
  mode,
  onEvent,
  onReact,
  onMakeOne,
}: TemplateProps<PaperMoonFields>) {
  const reduce = !!useReducedMotion();
  const s = S[data.locale] ?? S.en;
  const preview = mode === "preview";
  const audio = useGiftAudio(data.music, !preview);
  const fields = useMemo(() => readFields(data.fields), [data.fields]);
  const look = fields.look;

  const [phase, setPhase] = useState<Phase>(preview ? "met" : "apart");
  const [p, setP] = useState(preview ? 1 : 0);
  const [touched, setTouched] = useState(false);
  const [run, setRun] = useState(0);

  const begun = useRef(false);
  const metRef = useRef(preview);
  const drag = useRef<{ id: number; x: number; p: number; w: number } | null>(null);
  const moved = useRef(false);
  const auto = useRef<number | null>(null);
  const pRef = useRef(p);
  const eventRef = useRef(onEvent);
  useEffect(() => {
    eventRef.current = onEvent;
  });
  useEffect(() => () => void (auto.current && cancelAnimationFrame(auto.current)), []);

  // the lit layers, fetched and decoded while the two are still apart, so the light never flashes in
  useEffect(() => {
    if (preview) return;
    for (const l of LIT) {
      const img = new Image();
      img.src = src(look, `${l}-on`);
      void img.decode?.().catch(() => {});
    }
  }, [look, preview]);

  const instant = preview || reduce;
  const met = phase !== "apart";

  const begin = () => {
    setTouched(true);
    if (begun.current) return;
    begun.current = true;
    void audio.start();
    eventRef.current?.({ type: "started" });
  };

  const meet = useCallback(() => {
    drag.current = null;
    pRef.current = 1;
    setP(1);
    if (metRef.current) return;
    metRef.current = true;
    setPhase("met");
    eventRef.current?.({ type: "progress", pct: 50 });
  }, []);

  const move = (np: number) => {
    const v = Math.min(1, Math.max(0, np));
    pRef.current = v;
    if (v >= LOCK) meet();
    else setP(v);
  };

  /** A tap, Enter or Space: the whole pull plays by itself. */
  const playPull = () => {
    if (met || auto.current) return;
    begin();
    if (reduce) return meet();
    const from = pRef.current;
    const ms = 1600 * (1 - from) + 200;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      const v = from + (1 - from) * easeInOut(t);
      if (t >= 1 || v >= 1) {
        auto.current = null;
        return meet();
      }
      pRef.current = v;
      setP(v);
      auto.current = requestAnimationFrame(tick);
    };
    auto.current = requestAnimationFrame(tick);
  };

  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (met || auto.current || e.button > 0) return;
    const stage = e.currentTarget.closest(".pm-stage");
    const w = stage?.getBoundingClientRect().width ?? 1;
    drag.current = { id: e.pointerId, x: e.clientX, p: pRef.current, w };
    moved.current = false;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    begin();
  };
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) moved.current = true;
    if (moved.current) move(d.p + dx / (d.w * TRAVEL));
  };
  const onUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (drag.current?.id === e.pointerId) drag.current = null;
  };
  const onClick = () => {
    if (moved.current) {
      moved.current = false;
      return;
    }
    playPull();
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (met) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      begin();
      move(pRef.current + (e.key === "ArrowRight" ? 0.1 : -0.1));
    }
  };

  const readLetter = () => {
    setPhase("letter");
    eventRef.current?.({ type: "progress", pct: 70 });
  };
  const replay = () => {
    if (auto.current) cancelAnimationFrame(auto.current);
    auto.current = null;
    drag.current = null;
    moved.current = false;
    pRef.current = 0;
    metRef.current = false;
    setP(0);
    setTouched(false);
    setPhase("apart");
    setRun((r) => r + 1);
  };

  const line = fields.line.trim() || s.line;
  const ink = INK[look];

  return (
    <div
      className="pm-root absolute inset-0 overflow-hidden select-none"
      style={{ color: ink, fontFamily: "var(--gift-font-body)" }}
    >
      <style>{CSS}</style>
      {/* phones: the mat's own paper, stretched to the edges behind the frame */}
      <img
        aria-hidden="true"
        alt=""
        src={src(look, "mat")}
        draggable={false}
        className="pm-cream pointer-events-none absolute inset-0 h-full w-full max-w-none object-fill"
      />
      {/* wide screens: a dim wall with a little lamp light on it */}
      <div
        aria-hidden="true"
        className="pm-wall pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(60% 75% at 50% 42%, #574538 0%, #3a2e27 45%, #221a17 100%)",
        }}
      >
        <div
          className="absolute inset-0 opacity-80 mix-blend-multiply"
          style={{ backgroundImage: PAPER_GRAIN }}
        />
      </div>

      <div
        className="pm-stage"
        inert={phase === "letter"}
        aria-hidden={phase === "letter" || undefined}
      >
        {/* the frame round the picture, wide screens only */}
        <div
          aria-hidden="true"
          className="pm-frame pointer-events-none absolute"
          style={{
            inset: "calc(-2.6*var(--s))",
            background:
              "linear-gradient(135deg, #4a3428 0%, #2e2019 40%, #3b2a20 70%, #24180f 100%)",
            boxShadow:
              "0 calc(4*var(--s)) calc(9*var(--s)) rgba(0,0,0,.55), 0 calc(1*var(--s)) calc(2*var(--s)) rgba(0,0,0,.4), inset 0 0 0 1px rgba(255,235,210,.14)",
          }}
        />
        <Picture
          key={`picture-${run}`}
          look={look}
          figures={fields.figures}
          p={p}
          met={met}
          instant={instant}
          reduce={reduce}
        />

        {/* the pull tab, under the window */}
        <AnimatePresence>
          {!met ? (
            <motion.div
              key={`tab-${run}`}
              className="absolute"
              style={boxStyle(BOXES[`${look}/tab`])}
              exit={
                instant ? undefined : { opacity: 0, transition: { duration: 0.45, delay: 0.15 } }
              }
            >
              <button
                type="button"
                aria-label={s.tab}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                onClick={onClick}
                onKeyDown={onKey}
                className="absolute inset-0 cursor-grab rounded-[calc(1.5*var(--s))] outline-none focus-visible:ring-4 focus-visible:ring-[var(--gift-accent-soft)] active:cursor-grabbing"
                style={{
                  touchAction: "none",
                  transform: `translateX(${((p * TRAVEL) / BOXES[`${look}/tab`][2]) * 100}%)`,
                }}
              >
                <span
                  className="pm-nudge absolute inset-0 block"
                  style={
                    touched || reduce
                      ? undefined
                      : { animation: "pm-nudge 2.6s ease-in-out 1.4s infinite" }
                  }
                >
                  <img
                    src={src(look, "tab")}
                    alt=""
                    draggable={false}
                    className="pointer-events-none absolute inset-0 h-full w-full max-w-none"
                    // the paper's edge, and the shadow it casts on the mat, which the cut-out lost
                    style={{
                      filter:
                        "drop-shadow(0 0 0.6px rgba(90,70,50,.55)) drop-shadow(calc(.45*var(--s)) calc(.55*var(--s)) calc(.35*var(--s)) rgba(70,50,30,.38))",
                    }}
                  />
                </span>
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>
        {!met ? (
          <p
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 text-center leading-none lowercase transition-opacity duration-500"
            style={{
              top: pct(0.9805),
              fontSize: "max(calc(2.7*var(--s)), 9px)",
              letterSpacing: "0.14em",
              color: ink,
              opacity: touched ? 0 : 0.78,
            }}
          >
            {s.pull}
          </p>
        ) : null}

        {/* once they meet: the line, written on the mat under the window, and the way to the letter */}
        {met ? (
          <>
            <div
              className="pointer-events-none absolute flex items-center justify-center"
              style={{
                left: pct(ARCH.left),
                width: pct(ARCH.right - ARCH.left),
                top: pct(ARCH.bottom + 0.006),
                height: pct(0.048),
              }}
            >
              <Written
                key={`line-${run}`}
                at={1.5}
                dur={Math.min(2, 0.5 + line.length * 0.05)}
                instant={instant}
                className="max-w-full text-center text-pretty"
                style={{
                  fontFamily: HAND,
                  color: ink,
                  fontSize: `max(calc(${line.length > 26 ? 4.1 : 5.6}*var(--s)), ${line.length > 26 ? 10 : 12}px)`,
                  lineHeight: 1.05,
                }}
              >
                <span className="line-clamp-2">{line}</span>
              </Written>
            </div>
            {preview ? null : (
              <div className="absolute inset-x-0 flex justify-center" style={{ top: pct(0.952) }}>
                <motion.button
                  type="button"
                  onClick={readLetter}
                  initial={instant ? false : { opacity: 0, y: "30%" }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: instant ? 0 : 3, duration: 0.5 }}
                  className="rounded-full leading-none lowercase outline-none focus-visible:ring-4 focus-visible:ring-[var(--gift-accent-soft)]"
                  style={{
                    padding: "max(calc(1.3*var(--s)), 3px) max(calc(4*var(--s)), 10px)",
                    fontSize: "max(calc(3.1*var(--s)), 10px)",
                    letterSpacing: "0.1em",
                    color: ink,
                    border: `1px solid ${ink}55`,
                    background: "rgba(255,252,244,.45)",
                  }}
                >
                  {s.read} →
                </motion.button>
              </div>
            )}
          </>
        ) : null}
      </div>

      <AnimatePresence>
        {phase === "letter" ? (
          <LetterPage
            key={`letter-${run}`}
            data={data}
            mode={mode}
            ink={ink}
            reduce={reduce}
            back={s.back}
            onBack={() => setPhase("met")}
            onEvent={onEvent}
            onReact={onReact}
            onMakeOne={onMakeOne}
            onReplay={preview ? undefined : replay}
          />
        ) : null}
      </AnimatePresence>

      {preview ? null : <SoundToggle audio={audio} locale={data.locale} />}
    </div>
  );
}

/** The shadow box itself: the paper layers back to front, the two figures, the hearts and the mat. */
function Picture({
  look,
  figures,
  p,
  met,
  instant,
  reduce,
}: {
  look: PaperMoonLook;
  figures: Figures;
  p: number;
  met: boolean;
  instant: boolean;
  reduce: boolean;
}) {
  const starts = useMemo(
    () => ({ left: startFor(look, figures, "left"), right: startFor(look, figures, "right") }),
    [look, figures],
  );
  const lit = (layer: string) => (
    <span key={layer}>
      <img
        src={src(look, `${layer}-off`)}
        alt=""
        draggable={false}
        className="max-w-none"
        style={boxStyle(BOXES[`${look}/${layer}-off`])}
      />
      <img
        src={src(look, `${layer}-on`)}
        alt=""
        draggable={false}
        className="max-w-none"
        style={{
          ...boxStyle(BOXES[`${look}/${layer}-on`]),
          opacity: met ? 1 : 0,
          transition: instant ? "none" : "opacity 1.2s ease-in-out 0.15s",
        }}
      />
    </span>
  );
  const hearts = BOXES[`${look}/hearts`];
  const upBy = `-${((HEARTS_UP / hearts[3]) * 100).toFixed(2)}%`;
  // a walk that dies away at both ends, so they stand still before the first pull and when they meet
  const walking = Math.min(1, p * 10, (1 - p) * 10);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* everything behind the mat stops short of the frame's edge, so no dark sky shows along it between pixels */}
      <div className="absolute inset-0" style={{ clipPath: "inset(3px)" }}>
        {BEHIND.map(lit)}
        {(["left", "right"] as Side[]).map((side) => {
          const m = metresAt(starts[side], side, p);
          const at = placeFigure(look, figures, side, m);
          // The figure keeps the box it starts in and is carried along the hill by a transform: moving the
          // box itself would have the whole stack of paper painted again on every frame.
          const home = placeFigure(look, figures, side, starts[side]).box;
          const step = bob(m - starts[side]);
          const [, , w, h] = at.box;
          const dx = ((at.box[0] - home[0]) / w) * 100;
          const dy = ((at.box[1] - home[1] + step.lift * walking) / h) * 100;
          return (
            <div
              key={side}
              style={{
                ...boxStyle(home),
                transformOrigin: `${pct(at.foot.x)} ${pct(at.foot.y)}`,
                transform: `translate3d(${dx.toFixed(3)}%, ${dy.toFixed(3)}%, 0) rotate(${(step.tilt * walking).toFixed(2)}deg)`,
                willChange: "transform",
              }}
            >
              <img
                src={src(look, at.cut)}
                alt=""
                draggable={false}
                className="absolute inset-0 h-full w-full max-w-none"
                style={at.mirrored ? { transform: "scaleX(-1)" } : undefined}
              />
            </div>
          );
        })}
        {lit("fg")}
        <motion.div
          style={{ ...boxStyle(hearts), transformOrigin: "50% 0%" }}
          initial={instant || met ? false : { y: upBy }}
          animate={{ y: met ? "0%" : upBy }}
          transition={
            instant
              ? { duration: 0 }
              : { type: "spring", stiffness: 34, damping: 9, mass: 1, delay: 0.35 }
          }
        >
          <img
            src={src(look, "hearts")}
            alt=""
            draggable={false}
            className={`absolute inset-0 h-full w-full max-w-none ${met && !reduce ? "pm-sway" : ""}`}
            style={
              met && !reduce
                ? {
                    transformOrigin: "50% 0%",
                    animation: "pm-sway 4.2s ease-in-out 2.2s infinite alternate",
                  }
                : undefined
            }
          />
        </motion.div>
      </div>
      <img
        src={src(look, "mat")}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full max-w-none"
      />
    </div>
  );
}

/** The letter, on cream paper: the words in handwriting, the photos pinned with paper hinges, and the ending. */
function LetterPage({
  data,
  mode,
  ink,
  reduce,
  back,
  onBack,
  onEvent,
  onReact,
  onMakeOne,
  onReplay,
}: {
  data: TemplateProps<PaperMoonFields>["data"];
  mode: TemplateProps["mode"];
  ink: string;
  reduce: boolean;
  back: string;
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
    const rand = mulberry32(hashString(`${data.senderName}|${data.recipientName}|paper-moon`));
    return photos.map((_, i) => (i % 2 ? 1 : -1) * (0.8 + rand() * 1.8));
  }, [data.senderName, data.recipientName, photos]);
  const endRef = useRef<HTMLDivElement>(null);
  const ended = useRef(false);
  useEffect(() => {
    const el = endRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !ended.current) {
          ended.current = true;
          onEvent?.({ type: "ended" });
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [onEvent]);

  const text = "#3A2A2A";
  return (
    <motion.div
      className="pm-letter-bg absolute inset-0 z-20 scrollbar-none overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      transition={{ duration: reduce ? 0.15 : 0.5, ease: "easeOut" }}
    >
      <div className="mx-auto w-[min(90cqw,540px)] pt-[max(3cqh,16px)]">
        <button
          type="button"
          onClick={onBack}
          className="rounded-full px-3 py-2 text-[13px] leading-none tracking-[0.08em] lowercase outline-none focus-visible:ring-4 focus-visible:ring-[var(--gift-accent-soft)]"
          style={{ color: ink, background: "rgba(255,252,244,.6)", border: `1px solid ${ink}33` }}
        >
          ← {back}
        </button>
      </div>
      <motion.div
        className="relative mx-auto mt-[max(2.5cqh,14px)] mb-[max(7cqh,44px)] w-[min(90cqw,540px)] px-[min(7cqw,40px)] pt-[min(11cqw,56px)] pb-[min(9cqw,48px)]"
        style={
          {
            backgroundColor: SHEET,
            backgroundImage: PAPER_GRAIN,
            backgroundBlendMode: "multiply",
            color: text,
            boxShadow: "0 18px 50px rgba(60,40,25,.28)",
            "--k": "min(1cqw, 5.4px)",
          } as CSSProperties
        }
        initial={reduce ? false : { y: 24 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <MessageBody data={data} blocks={blocks} mode={mode} tone="light" face="hand" />

        {photos.length ? (
          <div className="mt-10 flex flex-col items-center gap-9">
            {photos.map((photo, i) => (
              <figure
                key={photo.url}
                className="relative w-[82%] bg-white p-[3.5%] pb-[4%] shadow-[0_8px_22px_rgba(60,40,25,.2)]"
                style={{ transform: `rotate(${tilts[i]}deg)` }}
              >
                <Hinge tilt={-tilts[i] * 1.5} />
                <img
                  src={photo.url}
                  alt={photo.alt ?? ""}
                  className="aspect-[4/5] w-full object-cover"
                  draggable={false}
                  loading="lazy"
                />
                {photo.caption ? (
                  <figcaption
                    className="pt-[4%] text-center text-[clamp(1.15rem,5.4cqw,1.5rem)] leading-tight"
                    style={{ fontFamily: HAND, color: text }}
                  >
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
            <p className="mb-4 text-center text-[11px] tracking-[0.25em] uppercase opacity-55">
              {t("ps")}
            </p>
            <SurpriseReveal
              surprise={data.surprise}
              locale={data.locale}
              tone="light"
              onReveal={() => onEvent?.({ type: "surprise" })}
            />
          </div>
        ) : null}
        <div ref={endRef} className="pt-10">
          <EndScreen
            data={data}
            tone="light"
            onReact={onReact}
            onMakeOne={onMakeOne}
            onReplay={onReplay}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}

/** A strip of cream paper holding a photo to the page. */
function Hinge({ tilt }: { tilt: number }) {
  return (
    <span
      aria-hidden="true"
      className="absolute"
      style={{
        left: "50%",
        top: "calc(-3*var(--k))",
        width: "calc(18*var(--k))",
        height: "calc(6*var(--k))",
        transform: `translateX(-50%) rotate(${tilt}deg)`,
        backgroundColor: "rgba(236,226,206,.92)",
        backgroundImage: PAPER_GRAIN,
        backgroundBlendMode: "multiply",
        boxShadow: "0 calc(.3*var(--k)) calc(.8*var(--k)) rgba(60,40,25,.18)",
      }}
    />
  );
}
