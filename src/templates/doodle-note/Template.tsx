"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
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
import { Confetti } from "../_shared/Confetti";
import { hashString, mulberry32 } from "../_shared/random";
import { COVER_VARS, PAPER_GRAIN } from "../_shared/cover-kit";
import { fieldsSchema, type DoodleNoteFields } from "./schema";
import { CoverHeart, Doodles, T, TickBox } from "./art";

const S = {
  en: { note: "a note for you", to: "to:", from: "from", unfold: "unfold it", hey: "hey {name},", opener: "I like you a lot.", question: "will you be my valentine?", yes: "yes", alsoYes: "YES!!", tick: "tick a box", turn: "turn it over", skip: "Finish the drawing" },
  es: { note: "una notita para ti", to: "para:", from: "de", unfold: "ábrela", hey: "hola {name},", opener: "Me gustas mucho.", question: "¿quieres ser mi san valentín?", yes: "sí", alsoYes: "¡¡SÍ!!", tick: "marca una casilla", turn: "dale la vuelta", skip: "Terminar el dibujo" },
};

type Paper = { page: string; rule: string; margin: string; desk: string; darkDesk: boolean; squared?: boolean };
const PAPERS: Record<DoodleNoteFields["paper"], Paper> = {
  ruled: { page: "#FFFAF0", rule: "#BCD3E6", margin: "#F0A3A3", desk: "#E9B7B3", darkDesk: false },
  squared: { page: "#FBFBF6", rule: "#C6DBD0", margin: "transparent", desk: "#BFD4C8", darkDesk: false, squared: true },
  kraft: { page: "#DDBE92", rule: "rgba(90,60,30,.2)", margin: "rgba(150,60,50,.38)", desk: "#4E3B2E", darkDesk: true },
  pink: { page: "#FFE6E9", rule: "#F3B8C3", margin: "#E98A9C", desk: "#B8324A", darkDesk: true },
};
const PENS: Record<DoodleNoteFields["pen"], string> = { blue: "#2B3A67", black: "#2A2622", purple: "#5B3B8C" };

const HAND = "var(--gift-font-hand)";
/** One ruled line. Every block on the note is a whole number of these tall, so the words sit on the rules. */
const LINE = "calc(9*var(--k))";

function paperBackground(p: Paper): CSSProperties {
  const rows = `repeating-linear-gradient(to bottom, transparent 0, transparent calc(${LINE} - 1.5px), ${p.rule} calc(${LINE} - 1.5px), ${p.rule} ${LINE})`;
  if (!p.squared) return { backgroundColor: p.page, backgroundImage: `${PAPER_GRAIN}, ${rows}`, backgroundBlendMode: "multiply, normal" };
  const half = "calc(4.5*var(--k))";
  const grid = (dir: string) => `repeating-linear-gradient(${dir}, transparent 0, transparent calc(${half} - 1px), ${p.rule} calc(${half} - 1px), ${p.rule} ${half})`;
  return { backgroundColor: p.page, backgroundImage: `${PAPER_GRAIN}, ${grid("to bottom")}, ${grid("to right")}`, backgroundBlendMode: "multiply, normal, normal" };
}

/** Washi tape holding something to the page. */
function Tape({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <span
      aria-hidden="true"
      className={className}
      style={{
        position: "absolute",
        background: "radial-gradient(circle, rgba(255,250,240,.75) 22%, transparent 26%) 0 0/calc(4.2*var(--k)) 100%, #F6C94C",
        opacity: 0.9,
        boxShadow: "0 calc(.3*var(--k)) calc(.8*var(--k)) rgba(60,30,20,.18)",
        ...style,
      }}
    />
  );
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

type Stage = "folded" | "note" | "letter";

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<DoodleNoteFields>) {
  const reduce = !!useReducedMotion();
  const s = S[data.locale] ?? S.en;
  const audio = useGiftAudio(data.music, mode !== "preview");
  const fields = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    return parsed.success ? parsed.data : fieldsSchema.parse({});
  }, [data.fields]);
  const paper = PAPERS[fields.paper];
  const pen = PENS[fields.pen];
  const preview = mode === "preview";

  const [stage, setStage] = useState<Stage>(preview ? "note" : "folded");
  const [answer, setAnswer] = useState<0 | 1 | null>(null);
  const [skipped, setSkipped] = useState(false);
  const [ready, setReady] = useState(preview || reduce);
  const [canTurn, setCanTurn] = useState(false);
  const [burst, setBurst] = useState(0);
  const [run, setRun] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const instant = preview || reduce || skipped;

  const unfold = () => {
    setStage("note");
    void audio.start();
    onEvent?.({ type: "started" });
  };
  const finishDrawing = () => {
    if (instant || answer !== null) return;
    setSkipped(true);
    setReady(true);
  };
  const tick = (which: 0 | 1) => {
    if (answer !== null || !ready) return;
    setAnswer(which);
    setBurst((b) => b + 1);
    onEvent?.({ type: "progress", pct: 50 });
    timer.current = setTimeout(() => setCanTurn(true), reduce ? 200 : 2300);
  };
  const turn = () => {
    setStage("letter");
    onEvent?.({ type: "progress", pct: 70 });
  };
  const replay = () => {
    if (timer.current) clearTimeout(timer.current);
    setAnswer(null);
    setSkipped(false);
    setReady(reduce);
    setCanTurn(false);
    setStage("folded");
    setRun((r) => r + 1);
  };

  const root: CSSProperties = { ...COVER_VARS, background: paper.desk, color: pen, fontFamily: "var(--gift-font-body)" };
  const labels = [fields.yes.trim() || s.yes, fields.alsoYes.trim() || s.alsoYes];

  return (
    <div className="absolute inset-0 overflow-hidden select-none" style={root}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-70 mix-blend-multiply" style={{ backgroundImage: PAPER_GRAIN }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(120% 90% at 50% 40%, rgba(255,255,255,.16), transparent 60%), radial-gradient(140% 120% at 50% 50%, transparent 55%, rgba(40,15,15,.22))" }} />

      <AnimatePresence mode="wait" initial={false}>
        {stage === "folded" ? (
          <motion.div key={`folded-${run}`} className="absolute inset-0 flex flex-col items-center justify-center" exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.12, transition: { duration: 0.3 } }}>
            <p className="text-[calc(2.6*var(--k))] font-semibold tracking-[0.3em] uppercase" style={{ color: paper.darkDesk ? "rgba(255,248,238,.8)" : "rgba(70,30,30,.6)" }}>
              {s.note}
            </p>
            <motion.button
              type="button"
              onClick={unfold}
              aria-label={s.unfold}
              className="relative mt-[calc(6*var(--k))] block h-[calc(52*var(--k))] w-[calc(72*var(--k))] outline-none focus-visible:ring-4 focus-visible:ring-white/70"
              initial={reduce ? false : { opacity: 0, y: 30, rotate: -11 }}
              animate={{ opacity: 1, y: 0, rotate: -5 }}
              transition={{ type: "spring", stiffness: 80, damping: 14, delay: 0.15 }}
              whileTap={{ scale: 0.97 }}
            >
              {/* The half folded underneath shows as a second edge. */}
              <span aria-hidden="true" className="absolute inset-0 translate-x-[calc(.9*var(--k))] translate-y-[calc(1.1*var(--k))] rotate-[1.2deg]" style={{ background: paper.page, filter: "brightness(.93)", boxShadow: "0 calc(2*var(--k)) calc(5*var(--k)) rgba(60,20,25,.3)" }} />
              <span className="absolute inset-0 flex flex-col items-center justify-center" style={{ backgroundColor: paper.page, backgroundImage: PAPER_GRAIN, backgroundBlendMode: "multiply" }}>
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[calc(1.4*var(--k))]" style={{ background: "linear-gradient(to bottom, rgba(60,30,20,.14), transparent)" }} />
                <span className="text-[calc(4.6*var(--k))] leading-none opacity-70" style={{ fontFamily: HAND }}>
                  {s.to}
                </span>
                <span className="mt-[calc(1.5*var(--k))] max-w-[88%] truncate text-[calc(10.5*var(--k))] leading-[1.1]" style={{ fontFamily: HAND }}>
                  {data.recipientName}
                </span>
                <span className="mt-[calc(2*var(--k))] block h-[calc(8*var(--k))] w-[calc(9*var(--k))]">
                  <CoverHeart accent="var(--gift-accent)" instant={reduce} />
                </span>
                <span className="absolute right-[calc(4*var(--k))] bottom-[calc(2.6*var(--k))] max-w-[70%] truncate text-[calc(4.2*var(--k))] leading-none opacity-70" style={{ fontFamily: HAND }}>
                  {s.from} {data.senderName}
                </span>
              </span>
            </motion.button>
            <motion.p
              aria-hidden="true"
              className="mt-[calc(9*var(--k))] rounded-full px-[calc(4.5*var(--k))] py-[calc(1.7*var(--k))] text-[calc(3.1*var(--k))] leading-none font-semibold tracking-[0.22em] uppercase"
              style={{ background: "rgba(255,255,255,.85)", color: "var(--gift-accent-deep)", boxShadow: "0 calc(.6*var(--k)) calc(2.4*var(--k)) rgba(70,35,25,.16)" }}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
            >
              {s.unfold}
            </motion.p>
          </motion.div>
        ) : stage === "note" ? (
          <motion.div
            key={`note-${run}`}
            className="absolute inset-0 flex flex-col items-center justify-center"
            style={{ perspective: "calc(300*var(--k))" }}
            exit={reduce ? { opacity: 0 } : { rotateY: 90, opacity: 0.4, transition: { duration: 0.32, ease: "easeIn" } }}
          >
            <motion.div
              className="relative w-[calc(86*var(--k))] rotate-[-1.6deg]"
              style={{ transformOrigin: "50% 0%", boxShadow: "0 calc(2.5*var(--k)) calc(7*var(--k)) rgba(60,20,25,.3)", ...paperBackground(paper) }}
              initial={preview || reduce ? false : { rotateX: -78, opacity: 0 }}
              animate={{ rotateX: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 70, damping: 15 }}
              onClick={finishDrawing}
            >
              <Tape style={{ left: "50%", top: "calc(-3.2*var(--k))", width: "calc(24*var(--k))", height: "calc(7*var(--k))", transform: "translateX(-50%) rotate(3deg)" }} />
              <span aria-hidden="true" className="absolute inset-y-0 left-[calc(10.5*var(--k))] w-[max(1.5px,calc(.3*var(--k)))]" style={{ background: paper.margin }} />
              {/* The crease the fold left. */}
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 h-[calc(2.4*var(--k))] -translate-y-1/2" style={{ background: "linear-gradient(to bottom, transparent, rgba(60,30,20,.07) 45%, rgba(255,255,255,.35) 55%, transparent)" }} />

              <div key={skipped ? "done" : "drawing"} className="relative pt-[calc(9*var(--k))] pr-[calc(5*var(--k))] pb-[calc(9*var(--k))] pl-[calc(14*var(--k))]" style={{ fontFamily: HAND }}>
                <Written at={T.hey} dur={0.7} instant={instant} className="truncate text-[calc(8.4*var(--k))]" style={{ height: LINE, lineHeight: LINE }}>
                  {s.hey.replace("{name}", data.recipientName)}
                </Written>
                <Written at={T.opener} dur={1.1} instant={instant} className="line-clamp-2 text-[calc(6.2*var(--k))] text-pretty" style={{ minHeight: `calc(2*${LINE})`, lineHeight: LINE }}>
                  {fields.opener.trim() || s.opener}
                </Written>

                <div className="-ml-[calc(5*var(--k))] w-[calc(72*var(--k))]" style={{ height: `calc(5*${LINE})` }}>
                  <Doodles figures={fields.figures} pen={pen} accent="var(--gift-accent)" instant={instant} answered={answer !== null} left={data.senderName} right={data.recipientName} />
                </div>

                <Written at={T.question} dur={1} instant={instant} className="line-clamp-2 text-[calc(6.8*var(--k))] text-pretty" style={{ minHeight: LINE, lineHeight: LINE }}>
                  {fields.question.trim() || s.question}
                </Written>

                <motion.div
                  className="flex items-center gap-[calc(5*var(--k))]"
                  style={{ height: `calc(2*${LINE})` }}
                  initial={instant ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: T.boxes, duration: 0.3 }}
                  onAnimationComplete={() => setReady(true)}
                >
                  {labels.map((label, i) => (
                    <button
                      key={i}
                      type="button"
                      disabled={answer !== null || (!ready && !instant)}
                      onClick={(e) => {
                        e.stopPropagation();
                        tick(i as 0 | 1);
                      }}
                      className="flex min-w-0 items-center gap-[calc(1.8*var(--k))] rounded-[calc(1.5*var(--k))] py-[calc(1.5*var(--k))] pr-[calc(1.5*var(--k))] text-left outline-none focus-visible:ring-4 focus-visible:ring-[var(--gift-accent-soft)]"
                      style={{ color: pen }}
                    >
                      <span className="block size-[calc(8*var(--k))] shrink-0">
                        <TickBox pen={pen} accent="var(--gift-accent)" ticked={answer === i} instant={instant} at={T.boxes + i * 0.25} />
                      </span>
                      <span className="truncate text-[calc(6.6*var(--k))] leading-none">{label}</span>
                    </button>
                  ))}
                </motion.div>

                <Written at={T.boxes + 0.5} dur={0.5} instant={instant} className="truncate text-right text-[calc(5.6*var(--k))]" style={{ height: LINE, lineHeight: LINE }}>
                  — {data.senderName}
                </Written>
              </div>
            </motion.div>

            <div className="mt-[calc(5*var(--k))] flex h-[calc(9*var(--k))] items-center">
              {answer === null ? (
                <motion.p
                  key="tick"
                  aria-hidden="true"
                  className="rounded-full px-[calc(4.5*var(--k))] py-[calc(1.7*var(--k))] text-[calc(3.1*var(--k))] leading-none font-semibold tracking-[0.22em] uppercase"
                  style={{ background: "rgba(255,255,255,.85)", color: "var(--gift-accent-deep)" }}
                  initial={instant ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: instant ? 0 : T.hint }}
                >
                  {s.tick}
                </motion.p>
              ) : canTurn ? (
                <motion.button
                  key="turn"
                  type="button"
                  onClick={turn}
                  className="rounded-full px-[calc(6*var(--k))] py-[calc(2.4*var(--k))] text-[calc(3.6*var(--k))] leading-none font-semibold shadow-lg outline-none focus-visible:ring-4 focus-visible:ring-white/70"
                  style={{ background: "var(--gift-accent)", color: "var(--gift-on-accent)" }}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {s.turn} →
                </motion.button>
              ) : null}
            </div>
            <Confetti burst={burst} shape="heart" colors={[data.accentColor, "#FFFFFF", "#F7B6BE"]} origin={{ x: 0.5, y: 0.6 }} count={70} />
          </motion.div>
        ) : (
          <LetterSide key={`letter-${run}`} data={data} mode={mode} paper={paper} reduce={reduce} onEvent={onEvent} onReact={onReact} onMakeOne={onMakeOne} onReplay={preview ? undefined : replay} />
        )}
      </AnimatePresence>

      <SoundToggle audio={audio} locale={data.locale} className={paper.darkDesk ? undefined : "bg-black/10 text-current"} />
    </div>
  );
}

/** The back of the note: the letter in handwriting, the photos taped on, and the ending. */
function LetterSide({
  data,
  mode,
  paper,
  reduce,
  onEvent,
  onReact,
  onMakeOne,
  onReplay,
}: {
  data: TemplateProps<DoodleNoteFields>["data"];
  mode: TemplateProps["mode"];
  paper: Paper;
  reduce: boolean;
  onEvent?: TemplateProps["onEvent"];
  onReact?: () => void;
  onMakeOne?: () => void;
  onReplay?: () => void;
}) {
  const t = useGiftStrings(data.locale);
  const blocks = useMemo(() => parseRichText(data.message), [data.message]);
  const photos = data.photos.slice(0, 6);
  const tilts = useMemo(() => {
    const rand = mulberry32(hashString(`${data.senderName}|${data.recipientName}|note`));
    return photos.map((_, i) => (i % 2 ? 1 : -1) * (1.2 + rand() * 2.2));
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

  const ink = "#3A2A2A";
  return (
    <motion.div
      className="absolute inset-0 overflow-y-auto scrollbar-none"
      style={{ perspective: 1400 }}
      initial={reduce ? { opacity: 0 } : { rotateY: -90, opacity: 0.4 }}
      animate={{ rotateY: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <div
        className="relative mx-auto my-[max(7cqh,44px)] w-[min(90cqw,540px)] px-[min(7cqw,40px)] pt-[min(11cqw,56px)] pb-[min(9cqw,48px)]"
        style={{ backgroundColor: paper.page, backgroundImage: PAPER_GRAIN, backgroundBlendMode: "multiply", color: ink, boxShadow: "0 18px 50px rgba(60,20,25,.3)", "--k": "min(1cqw, 5.4px)" } as CSSProperties}
      >
        <Tape style={{ left: "50%", top: "calc(-3.2*var(--k))", width: "calc(24*var(--k))", height: "calc(7*var(--k))", transform: "translateX(-50%) rotate(-2deg)" }} />
        <MessageBody data={data} blocks={blocks} mode={mode} tone="light" face="hand" />

        {photos.length ? (
          <div className="mt-10 flex flex-col items-center gap-9">
            {photos.map((photo, i) => (
              <figure key={photo.url} className="relative w-[82%] bg-white p-[3.5%] pb-[4%] shadow-[0_8px_22px_rgba(60,30,25,.22)]" style={{ transform: `rotate(${tilts[i]}deg)` }}>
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
    </motion.div>
  );
}
