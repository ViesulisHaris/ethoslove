"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo, useRef, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import type { GiftPhoto } from "@/lib/gift/schema";
import type { TemplateProps } from "../types";
import { giftString } from "../_shared/i18n";
import { PAPER_GRAIN } from "../_shared/cover-kit";
import { hashString } from "../_shared/random";
import { playEnvelope, playGlow, playPeg, playRustle, playSparkle } from "../_shared/night/sfx";
import { Cue, GiftShell, Hint, Over, ReadButton, StepNote, useFlow } from "../_shared/scene/kit";
import { cornersOf, Cut, OnQuad, placeOf, Scene, useArt, useGrab, useStage } from "../_shared/scene/stage";
import { clamp } from "../_shared/scene/fit";
import { fieldsSchema, type LastPieceFields } from "./schema";
import { cuts, homeOf, LYING, MIDDLE, outline, seams, SIDEWAYS, UPRIGHT, type Cutting } from "./jig";
import { Piece, usePicture } from "./Piece";
import { ART } from "./art-map";

const S = {
  en: {
    first: "put it back together",
    missing: "one is missing",
    last: "put it in",
    read: "turn it over",
    take: (n: number) => `Put piece ${n} in its place`,
    box: "Slide the little box open",
    lastOne: "Put the last piece in",
    label: "I kept the last one for you",
    pieces: "12 pieces",
  },
  es: {
    first: "vuelve a montarla",
    missing: "falta una",
    last: "ponla tú",
    read: "dale la vuelta",
    take: (n: number) => `Pon la pieza ${n} en su sitio`,
    box: "Abre la cajita",
    lastOne: "Pon la última pieza",
    label: "te guardé la última",
    pieces: "12 piezas",
  },
};

const FOCUS = { x: 1200, y: 800, w: 724, h: 1500 };
const BED = placeOf(ART, "velvet");
const SLIDE = 345;
const LABEL = { w: 240, h: 118 };

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<LastPieceFields>) {
  const s = S[data.locale] ?? S.en;
  const words = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    return (parsed.success && parsed.data.label.trim()) || s.label;
  }, [data.fields, s.label]);
  const first: GiftPhoto | undefined = data.photos[0];
  const c: Cutting = first?.width && first.height && first.width > first.height * 1.1 ? SIDEWAYS : UPRIGHT;
  const jig = useMemo(() => {
    const all = cuts(c, hashString(`${data.recipientName}|${data.senderName}`));
    return { outlines: Array.from({ length: c.cols * c.rows }, (_, i) => outline(c, all, i)), seams: seams(c, all) };
  }, [c, data.recipientName, data.senderName]);

  const root = useRef<HTMLDivElement>(null);
  const stage = useStage(root, ART, FOCUS);
  const picture = usePicture(first?.url);
  const drawn = useArt(ART, stage.phone, ["table", "drawer", "sleeve"]);
  const shown = drawn && picture.ready;

  const preview = mode === "preview";
  const everything = useMemo(() => [...c.loose, c.last], [c]);
  const [home, setHome] = useState<readonly number[]>([]);
  const [open, setOpen] = useState(false);
  const [call, setCall] = useState<Readonly<Record<number, number>>>({});
  /** A piece has been taken hold of since the last one went in: no need to show the way. */
  const [taken, setTaken] = useState(false);
  const slide = useMotionValue(0);
  const count = useRef(0);
  const opened = useRef(false);

  const flow = useFlow(data, mode, onEvent, () => {
    slide.set(0);
    count.current = 0;
    opened.current = false;
    setHome([]);
    setOpen(false);
    setCall({});
    setTaken(false);
  });
  const mute = flow.audio.muted;

  const isHome = (id: number) => home.includes(id) || c.placed.includes(id);
  const loose = c.loose.filter((id) => !home.includes(id));
  const done = everything.every((id) => home.includes(id));
  const phase = done ? "done" : loose.length ? "loose" : open ? "last" : "box";

  const arrive = (id: number) => {
    if (home.includes(id)) return;
    count.current += 1;
    playPeg(mute, 0.75);
    setTaken(false);
    setHome((l) => (l.includes(id) ? l : [...l, id]));
    flow.pct(4 + count.current * 3);
    if (count.current < everything.length) return;
    flow.after(160, () => playGlow(mute, { ms: 1500 }));
    flow.after(500, () => playSparkle(mute, { ms: 900 }));
  };
  const take = () => {
    flow.begin();
    setTaken(true);
    playEnvelope(mute, 0.4);
  };
  const slideOpen = () => {
    if (opened.current) return;
    opened.current = true;
    flow.begin();
    playRustle(mute, { ms: 320 });
    animate(slide, SLIDE, { duration: flow.reduce ? 0.01 : 0.5, ease: [0.3, 0, 0.2, 1] }).then(() => setOpen(true));
  };
  const boxGrab = useGrab(stage, {
    start: () => {
      if (opened.current) return false;
      flow.begin();
    },
    move: (g) => {
      if (opened.current) return;
      slide.set(clamp(g.dx, 0, SLIDE));
      if (g.dx > 150) slideOpen();
    },
    end: () => {
      if (!opened.current) animate(slide, 0, { duration: 0.24 });
    },
    tap: slideOpen,
  });
  const readIt = () => {
    playRustle(mute, { ms: 420 });
    flow.open();
  };
  const send = (id: number) => {
    take();
    setCall((m) => ({ ...m, [id]: (m[id] ?? 0) + 1 }));
  };

  const hint = !shown || preview || flow.letter ? null : phase === "loose" ? (home.length === 0 ? s.first : null) : phase === "box" ? s.missing : phase === "last" ? s.last : null;
  const next = phase === "loose" ? () => send(loose[0]) : phase === "box" ? slideOpen : phase === "last" ? () => send(c.last) : readIt;
  const nextHome = loose.length ? homeOf(c, loose[0]) : null;
  const hole = homeOf(c, c.last);
  const cell = { w: c.w / c.cols, h: c.h / c.rows };

  return (
    <GiftShell
      flow={flow}
      data={data}
      id="the-last-piece"
      phase={phase}
      room="#1a0e07"
      songAt="42%" // in the gap the pieces go into
      ink="#FFF2DE"
      rootRef={root}
      next={next}
      dim="rgba(20,10,5,.58)"
      letter={
        <StepNote
          data={data}
          mode={mode}
          flow={flow}
          accent={data.accentColor}
          tone="light"
          limit={215}
          face="hand"
          size="calc(5.7*var(--u))"
          enter={{ initial: { opacity: 0, rotateY: 80, scale: 0.94 }, animate: { opacity: 1, rotateY: 0, scale: 1 }, exit: { opacity: 0, rotateY: -60, scale: 0.96 } }}
          onStep={() => playEnvelope(mute, 0.5)}
          onEvent={onEvent}
          onReact={onReact}
          onMakeOne={onMakeOne}
          card={({ step, inner }) => (step.kind === "photo" ? <Print>{inner}</Print> : <Back c={c} seams={jig.seams}>{inner}</Back>)}
          photo={(p) => <Figure photo={p} />}
        />
      }
    >
      <Scene stage={stage} shown={shown} lean={flow.letter ? 1.05 : 1} plates={[{ name: "table", show: 1 }]}>
        {!stage.phone ? (
          <OnQuad corners={cornersOf(ART, "lid")} w={300} h={380} className="pointer-events-none">
            <div className="absolute overflow-hidden" style={{ left: 14, top: 14, width: 272, height: 300, background: "#c98f63" }}>
              {first ? <img src={first.url} alt="" draggable={false} className="h-full w-full object-cover" /> : null}
              <span className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(255,226,180,.12), rgba(40,16,4,.34))" }} />
            </div>
            <p className="absolute inset-x-0 text-center leading-none tracking-[.2em] uppercase" style={{ top: 336, fontSize: 15, fontWeight: 700, color: "#4a2d17", fontFamily: "var(--gift-font-body)" }}>
              {s.pieces}
            </p>
          </OnQuad>
        ) : null}

        {/* the shadow the pieces that are in lie in together */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ filter: "blur(7px)", opacity: 0.55, transform: "translate(5px, 8px)" }}>
          {jig.outlines.map((_, id) => {
            const at = homeOf(c, id);
            return <span key={id} className="absolute" style={{ left: at.x - cell.w / 2, top: at.y - cell.h / 2, width: cell.w, height: cell.h, background: "#0a0402", opacity: isHome(id) || preview ? 1 : 0, transition: "opacity .15s linear" }} />;
          })}
        </div>
        {jig.outlines.map((d, id) => {
          const lying = c.loose.indexOf(id);
          const last = id === c.last;
          return (
            <Piece
              key={`${flow.run}-${c.cols}-${id}`}
              c={c}
              id={id}
              d={d}
              picture={picture}
              name={data.recipientName}
              stage={stage}
              from={last ? { x: BED.x, y: BED.y, turn: -4 } : (LYING[lying] ?? { ...MIDDLE, turn: 0 })}
              home={isHome(id) || (preview && !last)}
              can={!preview && !isHome(id) && !flow.letter && (last ? open : lying >= 0)}
              z={last ? 3 : 5}
              quick={flow.reduce}
              label={last ? s.lastOne : s.take(id + 1)}
              testid={last ? "piece-last" : `piece-${id}`}
              call={call[id] ?? 0}
              onTake={take}
              onHome={() => arrive(id)}
            />
          );
        })}

        <Cut name="drawer" style={{ zIndex: 2 }} />
        <motion.div className="absolute inset-0" style={{ x: preview ? SLIDE : slide, zIndex: 4, pointerEvents: "none" }}>
          <Cut name="sleeve" />
          <OnQuad corners={cornersOf(ART, "label")} w={LABEL.w} h={LABEL.h}>
            <span className="absolute inset-0 grid place-items-center overflow-hidden px-[10px] text-center leading-[1.02] text-balance [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-hand)", fontWeight: 700, fontSize: words.length > 30 ? 31 : words.length > 18 ? 37 : 44, color: "#3b2415" }} data-testid="piece-label">
              {words}
            </span>
          </OnQuad>
          {!open && !preview ? <button type="button" aria-label={s.box} className="pointer-events-auto absolute cursor-grab rounded-[18px] outline-none focus-visible:ring-[8px] focus-visible:ring-[rgba(255,226,160,.9)] active:cursor-grabbing" style={{ left: 1046, top: 1196, width: 308, height: 202, touchAction: "none" }} {...boxGrab} data-testid="piece-box" /> : null}
        </motion.div>

        <div className="pointer-events-none absolute inset-0" style={{ zIndex: 9 }}>
          {shown && !preview && phase === "loose" && home.length === 0 && !taken && nextHome ? <Cue from={LYING[0]} to={nextHome} still={flow.still} delay={1.3} /> : null}
          {phase === "box" ? <Cue from={{ x: 1130, y: 1296 }} to={{ x: 1420, y: 1296 }} still={flow.still} delay={0.9} /> : null}
          {phase === "last" && !taken ? <Cue from={BED} to={hole} still={flow.still} delay={0.9} /> : null}
          {done && !flow.still ? (
            <div className="absolute overflow-hidden" style={{ left: MIDDLE.x - c.w / 2, top: MIDDLE.y - c.h / 2, width: c.w, height: c.h }}>
              <motion.span className="absolute" style={{ left: 0, top: -c.h * 0.3, width: 190, height: c.h * 1.6, rotate: 18, background: "linear-gradient(90deg, transparent, rgba(255,248,226,.5), transparent)" }} initial={{ x: -320 }} animate={{ x: c.w + 260 }} transition={{ duration: 1.25, delay: 0.25, ease: "easeInOut" }} />
            </div>
          ) : null}
        </div>
      </Scene>

      <Over stage={stage} at={{ x: 1200, y: 1070 }} className="z-10 -translate-x-1/2 -translate-y-1/2">
        {done && !flow.letter ? (
          <ReadButton onClick={readIt} still={flow.still} delay={1.1}>
            {s.read}
          </ReadButton>
        ) : null}
      </Over>
      <Hint text={hint} at="bottom" offset="calc(max(14px, 4.5*var(--u)) + env(safe-area-inset-bottom))" delay={phase === "loose" ? 0.9 : 0.5} />
      <span className="sr-only">{giftString(data.locale, "coverFor", { name: data.recipientName })}</span>
    </GiftShell>
  );
}

/** The grey back of the finished puzzle: board, flecks, and every cut showing through. */
function Back({ c, seams: d, children }: { c: Cutting; seams: string; children: ReactNode }) {
  return (
    <div className="relative flex max-h-full w-[min(84cqw,440px)] flex-col overflow-hidden" style={{ background: "linear-gradient(150deg, #ddd7ca, #cfc8b9)", color: "#2a211a", borderRadius: "calc(.8*var(--u))", boxShadow: "0 calc(3*var(--u)) calc(10*var(--u)) rgba(0,0,0,.55), inset 0 0 0 1px rgba(255,255,255,.25)", padding: "calc(9*var(--u)) calc(7.5*var(--u)) calc(8*var(--u))" }}>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: PAPER_GRAIN, mixBlendMode: "multiply" }} />
      <svg aria-hidden="true" viewBox={`0 0 ${c.w} ${c.h}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" fill="none">
        <path d={d} stroke="rgba(255,255,255,.4)" strokeWidth="1.6" transform="translate(1.1 1.3)" vectorEffect="non-scaling-stroke" />
        <path d={d} stroke="rgba(52,38,24,.3)" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="relative flex min-h-0 flex-col">{children}</div>
    </div>
  );
}

function Print({ children }: { children: ReactNode }) {
  return (
    <div className="relative max-h-full w-[min(82cqw,420px)]" style={{ background: "#f8f4ea", boxShadow: "0 calc(3*var(--u)) calc(10*var(--u)) rgba(0,0,0,.55)", padding: "calc(3.6*var(--u))" }}>
      {children}
    </div>
  );
}

function Figure({ photo }: { photo: GiftPhoto }) {
  const wide = !!photo.width && !!photo.height && photo.width > photo.height;
  return (
    <figure className="m-0 flex flex-col items-center">
      <img src={photo.url} alt={photo.alt ?? ""} draggable={false} className="block w-full object-cover" style={{ aspectRatio: wide ? "4 / 3" : "4 / 5", maxHeight: "52cqh" }} />
      {photo.caption ? (
        <figcaption className="pt-[calc(3.4*var(--u))] pb-[calc(.6*var(--u))] text-center text-[calc(5.2*var(--u))] leading-[1.15] [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-hand)", color: "#2f2620" }}>
          {photo.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
