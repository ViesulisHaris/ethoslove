"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import type { TemplateProps } from "../types";
import { giftString } from "../_shared/i18n";
import { PAPER_GRAIN } from "../_shared/cover-kit";
import { playRustle, playStamp, playTear } from "../_shared/night/sfx";
import { Cue, GiftShell, Hint, Over, ReadButton, StepNote, useFlow } from "../_shared/scene/kit";
import { cornersOf, Cut, OnQuad, Scene, useArt, useGrab, useStage, type Stage } from "../_shared/scene/stage";
import { clamp } from "../_shared/scene/fit";
import { fieldsSchema, type FinePrintFields } from "./schema";
import { balanced, bookOf, COVER, headline, pile, SHEET, smallSize, starred, type Coupon } from "./book";
import { ART, COVER_ROWS, ROWS } from "./art-map";

const S = {
  en: {
    small: "read the small print",
    tear: "tear it off",
    back: "tap to lean back",
    last: "the last one",
    read: "read the letter",
    aSmall: "Read the small print",
    aTear: (g: string) => `Tear off this coupon, ${g}`,
    done: (g: string) => `${g}: redeemed`,
    title: "Coupon book",
    owner: (n: string) => `property of ${n}`,
    perforation: "tear here to redeem",
    banner: "this coupon is good for",
    sub: "no questions asked*",
    number: (i: number, n: number) => `No. ${i} of ${n}`,
    stamp: "Redeemed",
    empty: "no coupons left",
    terms: "Terms and conditions",
    ours: {
      coupons: ["One back rub", "Control of the remote", "Breakfast in bed", "One argument, won"],
      small: ["Valid for ninety seconds. Sighing voids this coupon. {sender}'s decision is final.", "For one evening. Excludes finals, premieres and anything {sender} was already watching.", "Toast counts as breakfast. Crumbs are the holder's responsibility.", "Cannot be used on arguments {sender} was about to win anyway. So, none of them."],
      final: "No expiry date. I checked with management.",
      nobody: "the issuer",
    },
  },
  es: {
    small: "lee la letra pequeña",
    tear: "arráncalo",
    back: "toca para alejarte",
    last: "el último",
    read: "leer la carta",
    aSmall: "Lee la letra pequeña",
    aTear: (g: string) => `Arranca el vale: ${g}`,
    done: (g: string) => `${g}: canjeado`,
    title: "Talonario de vales",
    owner: (n: string) => `propiedad de ${n}`,
    perforation: "arranca por aquí para canjear",
    banner: "este vale sirve para",
    sub: "sin hacer preguntas*",
    number: (i: number, n: number) => `N.º ${i} de ${n}`,
    stamp: "Canjeado",
    empty: "no quedan vales",
    terms: "Términos y condiciones",
    ours: {
      coupons: ["Un masaje de espalda", "El mando de la tele", "Desayuno en la cama", "Una discusión ganada"],
      small: ["Válido durante noventa segundos. Suspirar anula este vale. La decisión de {sender} es inapelable.", "Durante una tarde. No incluye finales, estrenos ni nada que {sender} ya estuviera viendo.", "Las tostadas cuentan como desayuno. Las migas corren a cargo de quien lo canjea.", "No sirve para discusiones que {sender} fuera a ganar de todos modos. O sea, ninguna."],
      final: "Sin fecha de caducidad. Lo he consultado con dirección.",
      nobody: "quien firma",
    },
  },
};
type Words = (typeof S)["en"];

/** The phone's picture is the middle third of the desk: that is where the book lies. */
const X0 = ART.middle.x;
const FOCUS = { x: X0 + 530, y: 870, w: 850, h: 1700 };
const QUAD = cornersOf(ART, "slip");
const HEAD = cornersOf(ART, "cover");
const MID = { x: QUAD.reduce((a, p) => a + p.x, 0) / 4, y: QUAD.reduce((a, p) => a + p.y, 0) / 4 };
/** Where the small print is, for leaning in to it. */
const SMALL = { x: X0 + 487, y: 1268 };
/** How far a coupon has to be pulled before the perforation gives. */
const HOLDS = 170;
const INK = "#1c0e10";
const RED = "#7c1622";

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<FinePrintFields>) {
  const s = S[data.locale] ?? S.en;
  const book = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    return bookOf(parsed.success ? parsed.data : { coupons: [], smallPrint: [], final: "" }, data.senderName, s.ours);
  }, [data.fields, data.senderName, s.ours]);
  const n = book.coupons.length;

  const root = useRef<HTMLDivElement>(null);
  const stage = useStage(root, ART, FOCUS);
  const shown = useArt(ART, stage.phone, ["pad", "slip", "last"]);

  const preview = mode === "preview";
  /** How many have come off, and how many of those have been stamped and dropped. */
  const [torn, setTorn] = useState(0);
  const [down, setDown] = useState(0);
  const [lean, setLean] = useState(false);
  const [seen, setSeen] = useState(-1);
  const flow = useFlow(data, mode, onEvent, () => {
    setTorn(0);
    setDown(0);
    setLean(false);
    setSeen(-1);
  });
  const mute = flow.audio.muted;
  const empty = torn >= n;
  const top = book.coupons[Math.min(torn, n - 1)];

  const leanIn = (on: boolean) => {
    flow.begin();
    setLean(on);
    playRustle(mute, { ms: 160 });
    if (on) setSeen(torn);
  };
  const off = (i: number) => {
    playTear(mute, 320);
    setLean(false);
    setTorn(i + 1);
    flow.pct(4 + Math.round(((i + 1) / n) * 20));
  };
  const readIt = () => {
    playRustle(mute, { ms: 420 });
    flow.open();
  };
  /** Pulls the one on top off, for a key. */
  const pull = useRef<(() => void) | null>(null);

  const phase = empty ? (down >= n ? "empty" : "stamping") : lean ? "leaning" : torn > down ? "stamping" : seen === torn ? "seen" : "book";
  const hint = !shown || preview || flow.letter ? null : phase === "book" ? s.small : phase === "seen" ? (torn === n - 1 && n > 1 ? s.last : s.tear) : phase === "leaning" && torn === 0 ? s.back : null;
  const next = phase === "book" ? () => leanIn(true) : phase === "leaning" ? () => leanIn(false) : phase === "seen" ? () => pull.current?.() : phase === "empty" ? readIt : null;

  const { fit } = stage;
  const at = { x: fit.x + SMALL.x * fit.s, y: fit.y + SMALL.y * fit.s };
  const screen = { x: ((fit.x0 + fit.x1) / 2) * fit.s + fit.x, y: ((fit.y0 + fit.y1) / 2) * fit.s + fit.y };
  // as near as the small print is still whole on the screen
  const near = clamp(((fit.x1 - fit.x0) * 0.95) / 545, 1.3, 2.4);

  return (
    <GiftShell
      flow={flow}
      data={data}
      id="the-fine-print"
      phase={phase}
      room="#1a0e08"
      songAt="calc(100% - max(30px, 5%))" // under the book
      ink="#FFF1DE"
      rootRef={root}
      next={next}
      dim="rgba(18,8,5,.6)"
      letter={
        <StepNote
          data={data}
          mode={mode}
          flow={flow}
          accent={data.accentColor}
          tone="light"
          limit={215}
          size="calc(4.8*var(--u))"
          enter={{ initial: { opacity: 0, y: 46, rotate: 2 }, animate: { opacity: 1, y: 0, rotate: 0 }, exit: { opacity: 0, y: -30, rotate: -1.5 } }}
          onStep={() => playRustle(mute, { ms: 220 })}
          onEvent={onEvent}
          onReact={onReact}
          onMakeOne={onMakeOne}
          card={({ step, index, inner }) => (
            <Terms head={step.kind === "words" ? s.terms : null} clause={index + 1}>
              {inner}
            </Terms>
          )}
          photo={(p) => (
            <figure className="m-0 flex flex-col items-center">
              <img src={p.url} alt={p.alt ?? ""} draggable={false} className="block w-full object-cover" style={{ aspectRatio: p.width && p.height && p.width > p.height ? "4 / 3" : "4 / 5", maxHeight: "44cqh", boxShadow: `0 0 0 1.5px ${RED}` }} />
              {p.caption ? (
                <figcaption className="pt-[calc(3.6*var(--u))] text-center text-[calc(4.3*var(--u))] leading-[1.3] italic [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-display)" }}>
                  {p.caption}
                </figcaption>
              ) : null}
            </figure>
          )}
        />
      }
    >
      <motion.div className="absolute inset-0" style={{ transformOrigin: `${at.x}px ${at.y}px` }} initial={false} animate={lean ? { scale: near, x: screen.x - at.x, y: screen.y - at.y } : { scale: 1, x: 0, y: 0 }} transition={{ duration: flow.still ? 0 : 0.5, ease: [0.45, 0, 0.2, 1] }} data-testid="print-stage">
        <Scene
          stage={stage}
          shown={shown}
          lean={flow.letter ? 1.05 : 1}
          plates={[
            { name: "pad", show: 1 },
            { name: "last", show: empty ? 1 : 0, fade: 0.12 },
          ]}
        >
          <OnQuad corners={HEAD} w={COVER.w} h={COVER.h} className="pointer-events-none">
            <Line at={COVER_ROWS.title} of={COVER.h} size={Math.min(52, 900 / s.title.length)} style={{ color: "#f0e2c4", fontFamily: "var(--gift-font-display)", letterSpacing: ".07em", textTransform: "uppercase" }}>
              {s.title}
            </Line>
            <Line at={COVER_ROWS.owner} of={COVER.h} size={Math.min(25, 900 / Math.max(12, s.owner(data.recipientName).length))} style={{ color: "#f0d9bd", fontStyle: "italic" }}>
              {s.owner(data.recipientName)}
            </Line>
          </OnQuad>

          {empty ? (
            <OnQuad corners={QUAD} w={SHEET.w} h={SHEET.h} className="pointer-events-none">
              <motion.div className="absolute inset-0" initial={flow.still ? false : { opacity: 0 }} animate={{ opacity: down >= n ? 1 : 0 }} transition={{ duration: 0.8 }} style={{ color: "#f1e5ca" }}>
                <Line at={0.2} of={SHEET.h} size={24} style={{ letterSpacing: ".2em", textTransform: "uppercase", opacity: 0.86 }}>
                  {s.empty}
                </Line>
                <p className="absolute inset-x-[9%] -translate-y-1/2 text-center leading-[1.14] text-balance italic [overflow-wrap:anywhere]" style={{ top: SHEET.h * 0.36, fontFamily: "var(--gift-font-display)", fontSize: book.final.length > 46 ? 52 : 60 }} data-testid="print-final">
                  {book.final}
                </p>
                <Line at={0.535} of={SHEET.h} size={40} style={{ fontFamily: "var(--gift-font-hand)" }}>
                  {data.senderName}
                </Line>
              </motion.div>
            </OnQuad>
          ) : torn + 1 < n ? (
            // what is printed on the next one, for when this one comes away
            <Printed words={s} offer={book.coupons[torn + 1]} i={torn + 1} n={n} />
          ) : null}

          {book.coupons.map((c, i) =>
            i <= torn ? (
              <Slip
                key={`${flow.run}-${i}`}
                stage={stage}
                words={s}
                offer={c}
                i={i}
                n={n}
                still={flow.reduce}
                can={!preview && i === torn && !lean && !flow.letter && down === torn}
                seen={seen === i}
                onPull={(fn) => {
                  pull.current = fn;
                }}
                onBegin={flow.begin}
                onLean={() => leanIn(true)}
                onOff={() => off(i)}
                onStamp={() => playStamp(mute)}
                onDown={() => {
                  playRustle(mute, { ms: 200 });
                  setDown(i + 1);
                }}
              />
            ) : null,
          )}

          {shown && phase === "book" && torn === 0 ? <Cue from={SMALL} still={flow.still} delay={1.2} size={150} tint="255,214,190" /> : null}
          {phase === "seen" && torn === 0 ? <Cue from={{ x: X0 + 520, y: 760 }} to={{ x: X0 + 560, y: 1130 }} still={flow.still} delay={0.7} size={120} tint="255,214,190" /> : null}
        </Scene>
      </motion.div>

      {lean ? <button type="button" aria-label={s.back} className="absolute inset-0 z-10 cursor-zoom-out outline-none focus-visible:ring-4 focus-visible:ring-white/60 focus-visible:ring-inset" onClick={() => leanIn(false)} data-testid="print-back" /> : null}
      <Over stage={stage} at={{ x: X0 + 487, y: 1180 }} className="z-10 -translate-x-1/2 -translate-y-1/2">
        {phase === "empty" && !flow.letter ? (
          <ReadButton onClick={readIt} still={flow.still} delay={1.3}>
            {s.read}
          </ReadButton>
        ) : null}
      </Over>
      <Hint text={hint} shade="rgba(44,20,8,.5)" at={phase === "leaning" ? "bottom" : "top"} offset={phase === "leaning" ? undefined : `${Math.max(12, fit.y + 128 * fit.s - 34).toFixed(0)}px`} delay={torn === 0 && phase === "book" ? 0.9 : 0.35} />
      <span className="sr-only" aria-live="polite">
        {lean ? top.small : down > 0 && down <= n ? s.done(book.coupons[down - 1].good) : giftString(data.locale, "coverFor", { name: data.recipientName })}
      </span>
    </GiftShell>
  );
}

/** One printed line across a surface, its middle `at` of the way down it. */
function Line({ at, of, size, children, style }: { at: number; of: number; size: number; children: ReactNode; style?: CSSProperties }) {
  return (
    <span className="absolute inset-x-0 block -translate-y-1/2 text-center leading-none whitespace-nowrap" style={{ top: at * of, fontSize: size, ...style }}>
      {children}
    </span>
  );
}

/** Everything that is printed on one coupon, pressed into its paper. */
function Printed({ words: s, offer, i, n }: { words: Words; offer: Coupon; i: number; n: number }) {
  const h = headline(offer.good);
  const small = starred(offer.small);
  const size = smallSize(small);
  return (
    <OnQuad corners={QUAD} w={SHEET.w} h={SHEET.h} className="pointer-events-none" style={{ mixBlendMode: "multiply" }}>
      <Line at={ROWS.tear} of={SHEET.h} size={16.5} style={{ color: RED, fontStyle: "italic", letterSpacing: ".08em" }}>
        {s.perforation}
      </Line>
      <Line at={ROWS.banner} of={SHEET.h} size={Math.min(28, 640 / s.banner.length)} style={{ color: INK, fontFamily: "var(--gift-font-display)", letterSpacing: ".1em", textTransform: "uppercase" }}>
        {s.banner}
      </Line>
      <p className="absolute inset-x-0 -translate-y-1/2 text-center leading-[1.02] whitespace-nowrap" style={{ top: (ROWS.headline + (h.lines === 2 ? 0.008 : 0)) * SHEET.h, fontFamily: "var(--gift-font-display)", fontSize: h.size, color: INK }} data-testid={`print-good-${i}`}>
        {h.lines === 1 ? (
          offer.good
        ) : (
          balanced(offer.good).map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))
        )}
      </p>
      <Line at={ROWS.sub} of={SHEET.h} size={31} style={{ color: RED, fontStyle: "italic", fontFamily: "var(--gift-font-display)" }}>
        {s.sub}
      </Line>
      <p className="absolute -translate-y-1/2 text-center text-balance italic [overflow-wrap:anywhere]" style={{ left: "13%", right: "13%", top: ROWS.small[1] * SHEET.h, fontSize: size, lineHeight: 1.36, color: INK }} data-testid={`print-small-${i}`}>
        {small}
      </p>
      <Line at={ROWS.number} of={SHEET.h} size={20} style={{ color: RED, letterSpacing: ".1em" }}>
        {s.number(i + 1, n)}
      </Line>
    </OnQuad>
  );
}

/** One coupon, in the book until it is pulled off, then held up, stamped, and dropped on the pile. */
function Slip({ stage, words: s, offer, i, n, still, can, seen, onPull, onBegin, onLean, onOff, onStamp, onDown }: { stage: Stage; words: Words; offer: Coupon; i: number; n: number; still: boolean; can: boolean; seen: boolean; /** Given what pulls it off by itself, while it can be. */ onPull: (fn: (() => void) | null) => void; onBegin: () => void; onLean: () => void; onOff: () => void; onStamp: () => void; onDown: () => void }) {
  const [place, setPlace] = useState<"book" | "hand" | "pile">("book");
  const [stamped, setStamped] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const turn = useMotionValue(0);
  const scale = useMotionValue(1);
  const lift = useMotionValue(0);
  const shadow = useTransform(lift, (v) => `drop-shadow(${(4 + v * 8).toFixed(1)}px ${(8 + v * 22).toFixed(1)}px ${(5 + v * 14).toFixed(1)}px rgba(10,3,2,${(0.5 * Math.min(1, v * 6)).toFixed(3)}))`);
  const gone = useRef(false);

  /** Held up in the middle, stamped, and let fall. */
  const redeem = async () => {
    const q = still ? 0.01 : 1;
    const o = { duration: 0.34 * q, ease: [0.3, 0, 0.2, 1] as const };
    animate(x, 8, o);
    animate(turn, -2.5, o);
    animate(scale, 0.96, o);
    animate(lift, 1, o);
    await animate(y, 40, o);
    setStamped(true);
    onStamp();
    await new Promise((r) => setTimeout(r, still ? 500 : 780));
    setPlace("pile");
    const to = pile(i);
    const f = { duration: 0.5 * q, ease: [0.45, 0, 0.35, 1] as const };
    animate(x, to.x, f);
    animate(turn, to.turn, f);
    animate(scale, 0.86, f);
    animate(lift, 0.25, f);
    await animate(y, to.y, f);
    onDown();
  };
  const comeOff = () => {
    if (gone.current) return;
    gone.current = true;
    setPlace("hand");
    onOff();
  };
  const byItself = () => {
    onBegin();
    comeOff();
    void redeem();
  };
  const grab = useGrab(stage, {
    start: () => {
      if (!can || gone.current) return false;
      onBegin();
    },
    move: (g) => {
      if (!gone.current) {
        const t = clamp(g.dy / HOLDS, 0, 1);
        y.set(t * 26);
        turn.set(clamp(g.dx / 90, -1.4, 1.4) * t);
        if (g.dy < HOLDS) return;
        comeOff();
        animate(lift, 1, { duration: 0.2 });
      }
      x.set(clamp(g.dx, -420, 420));
      y.set(clamp(26 + (g.dy - HOLDS), -200, 760));
      turn.set(clamp(g.dx / 34, -9, 9));
    },
    end: () => {
      if (gone.current) return void redeem();
      animate(y, 0, { type: "spring", stiffness: 420, damping: 18 });
      animate(turn, 0, { duration: 0.2 });
    },
    tap: () => (seen ? byItself() : onLean()),
  });
  useEffect(() => {
    if (!can) return;
    onPull(byItself);
    return () => onPull(null);
  });
  return (
    <motion.div className="pointer-events-none absolute inset-0" style={{ x, y, rotate: turn, scale, transformOrigin: `${MID.x}px ${MID.y}px`, zIndex: place === "hand" ? 6 : place === "pile" ? 4 : 2 }} data-place={place} data-testid={`print-slip-${i}`}>
      <motion.div className="absolute inset-0" style={{ filter: place === "book" ? "none" : shadow }}>
        <Cut name="slip" />
        <Printed words={s} offer={offer} i={i} n={n} />
        {stamped ? (
          <OnQuad corners={QUAD} w={SHEET.w} h={SHEET.h}>
            <motion.span className="absolute left-1/2 block leading-none whitespace-nowrap uppercase" style={{ top: SHEET.h * 0.335, x: "-50%", rotate: -12, color: "#96101f", border: "7px double #96101f", background: "rgba(236,223,194,.6)", borderRadius: 10, padding: "16px 24px 14px", fontFamily: "var(--gift-font-display)", fontWeight: 700, fontSize: 84, letterSpacing: ".04em" }} initial={still ? false : { opacity: 0, scale: 1.6 }} animate={{ opacity: 0.92, scale: 1 }} transition={{ duration: 0.09, ease: "easeIn" }} data-testid={`print-stamp-${i}`}>
              {s.stamp}
            </motion.span>
          </OnQuad>
        ) : null}
      </motion.div>
      {(can && place === "book") || place === "hand" ? <button type="button" aria-label={seen ? s.aTear(offer.good) : s.aSmall} className="pointer-events-auto absolute cursor-grab rounded-[24px] outline-none focus-visible:ring-[7px] focus-visible:ring-[rgba(255,224,170,.9)] active:cursor-grabbing" style={{ left: X0 + 170, top: 350, width: 690, height: 1080, touchAction: "none" }} {...grab} data-testid="print-coupon" /> : null}
    </motion.div>
  );
}

/** A page of terms: the coupon's paper and its red frame, a clause to a page. */
function Terms({ head, clause, children }: { head: string | null; clause: number; children: ReactNode }) {
  return (
    <div className="relative flex max-h-full w-[min(84cqw,440px)] flex-col" style={{ background: "linear-gradient(160deg, #f6ecd6, #eadcbd)", color: "#2a1414", borderRadius: "calc(.6*var(--u))", boxShadow: "0 calc(3*var(--u)) calc(10*var(--u)) rgba(0,0,0,.6)", padding: "calc(8.6*var(--u)) calc(9*var(--u)) calc(9*var(--u))" }}>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: PAPER_GRAIN, mixBlendMode: "multiply" }} />
      <span aria-hidden="true" className="pointer-events-none absolute" style={{ inset: "calc(3*var(--u))", border: "calc(.9*var(--u)) solid #a92431" }} />
      <span aria-hidden="true" className="pointer-events-none absolute" style={{ inset: "calc(4.8*var(--u))", border: "0.75px solid #a92431", opacity: 0.7 }} />
      {head ? (
        <p className="relative mb-[calc(4*var(--u))] flex items-baseline justify-between gap-3 text-[calc(2.7*var(--u))] leading-none tracking-[.16em] uppercase" style={{ color: "#8f1d29" }}>
          <span>{head}</span>
          <span className="tracking-[.04em] normal-case">§ {clause}</span>
        </p>
      ) : null}
      <div className="relative flex min-h-0 flex-col">{children}</div>
    </div>
  );
}
