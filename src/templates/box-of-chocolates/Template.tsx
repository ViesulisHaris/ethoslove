"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import type { TemplateProps } from "../types";
import { giftString } from "../_shared/i18n";
import { PAPER_GRAIN } from "../_shared/cover-kit";
import { playCrackle, playFlap, playRustle, playSparkle, playTink, playWhoosh } from "../_shared/night/sfx";
import { Burst, Cue, GiftShell, Hint, Over, ReadButton, StepNote, Title, useFlow } from "../_shared/scene/kit";
import { Cut, placeOf, Scene, useArt, useGrab, useStage, type Stage } from "../_shared/scene/stage";
import { clamp } from "../_shared/scene/fit";
import { fieldsSchema, type ChocolateFields } from "./schema";
import { ART } from "./art-map";

const S = {
  en: {
    lift: "lift the lid",
    pick: "pick one",
    bite: "take a bite",
    last: "one left. it is yours",
    note: "read the leaflet",
    grab: "Lift the lid off",
    take: (n: string) => `Take the ${n.toLowerCase()}`,
    eat: "Take a bite",
    names: ["Cocoa truffle", "Salted caramel", "Raspberry heart", "Hazelnut praline", "White chocolate and raspberry", "Gianduja"],
    ours: ["how you laugh before the joke is over", "how you hold my hand without looking", "how you say my name when you are half asleep", "how you dance when you think I am not looking", "how you always know when I need quiet", "everything I have not told you yet"],
  },
  es: {
    lift: "levanta la tapa",
    pick: "elige uno",
    bite: "dale un mordisco",
    last: "queda uno. es tuyo",
    note: "leer el folleto",
    grab: "Levanta la tapa",
    take: (n: string) => `Coge el bombón: ${n.toLowerCase()}`,
    eat: "Dale un mordisco",
    names: ["Trufa de cacao", "Caramelo salado", "Corazón de frambuesa", "Praliné de avellana", "Chocolate blanco y frambuesa", "Gianduja"],
    ours: ["que te ríes antes de que acabe el chiste", "que me das la mano sin mirar", "cómo dices mi nombre medio en sueños", "cómo bailas cuando crees que no te veo", "que siempre sabes cuándo necesito silencio", "todo lo que aún no te he dicho"],
  },
};

const FOCUS = { x: 1200, y: 800, w: 736, h: 1230 };
const HOLD = placeOf(ART, "hold");
const LID = placeOf(ART, "lid");
/** Where the bite is taken, seen from the middle of the chocolate, and what falls from each. */
const BITE = { x: 70, y: 40 };
const CRUMBS = [
  ["#3a2016", "#5a3524", "#24120b"],
  ["#7a4222", "#c9822c", "#e0a24a"],
  ["#2a1410", "#a81f38", "#44201a"],
  ["#2a1712", "#c9a06a", "#402318"],
  ["#efe0bd", "#c23a52", "#d9c394"],
  ["#6b3a1e", "#8a5530", "#4a2614"],
] as const;
const CRUMB_SIZE = [5, 13] as const;

type Hand = { readonly k: number; readonly bitten: boolean; readonly gone: boolean };

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<ChocolateFields>) {
  const s = S[data.locale] ?? S.en;
  const lines = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    const own = parsed.success ? parsed.data.lines : [];
    return s.ours.map((o, i) => own[i]?.trim() || o);
  }, [data.fields, s.ours]);

  const root = useRef<HTMLDivElement>(null);
  const stage = useStage(root, ART, FOCUS);
  const shown = useArt(ART, stage.phone, ["open", "lid", "lid-up"]);

  const preview = mode === "preview";
  const [open, setOpen] = useState(preview);
  const [lifting, setLifting] = useState(false);
  const [eaten, setEaten] = useState<readonly number[]>([]);
  const [hand, setHand] = useState<Hand | null>(null);
  const lift = useMotionValue(0);
  const side = useMotionValue(0);
  const off = useMotionValue(0);

  const flow = useFlow(data, mode, onEvent, () => {
    lift.set(0);
    side.set(0);
    off.set(0);
    setOpen(false);
    setLifting(false);
    setEaten([]);
    setHand(null);
  });
  const mute = flow.audio.muted;

  const away = () => {
    if (open) return;
    setOpen(true);
    setLifting(false);
    playWhoosh(mute, { ms: 420 });
    flow.after(flow.reduce ? 0 : 480, () => playSparkle(mute, { ms: 900 }));
    flow.pct(5);
    animate(lift, 1, { duration: 0.2 });
    animate(off, 1, { duration: flow.reduce ? 0.01 : 0.62, ease: [0.4, 0, 0.9, 0.6] });
  };
  const raise = () => {
    if (open) return;
    flow.begin();
    playFlap(mute);
    animate(lift, 1, { duration: flow.reduce ? 0.01 : 0.34, ease: [0.4, 0, 0.6, 1] }).then(away);
  };
  const lidGrab = useGrab(stage, {
    start: () => {
      if (open) return false;
      flow.begin();
    },
    move: (g) => {
      if (open) return;
      if (!lifting) {
        setLifting(true);
        playFlap(mute);
      }
      const t = clamp(-g.dy / 330, 0, 1);
      lift.set(t);
      side.set(clamp(g.dx, -240, 240) * t);
      if (t >= 1) away();
    },
    end: () => {
      setLifting(false);
      if (open) return;
      if (lift.get() > 0.45) away();
      else {
        animate(lift, 0, { duration: 0.3, ease: [0.5, 0, 0.8, 0.6] });
        animate(side, 0, { duration: 0.3 });
      }
    },
    tap: raise,
  });

  const pick = (k: number) => {
    if (!open || hand || eaten.includes(k)) return;
    flow.begin();
    setHand({ k, bitten: false, gone: false });
    playRustle(mute, { ms: 200 });
    flow.after(flow.reduce ? 0 : 420, () => playTink(mute, 2 + eaten.length, "walk", 0.4));
  };
  /** One bite to see what is in it, and then the rest. */
  const bite = () => {
    if (!hand || hand.bitten) return;
    const k = hand.k;
    setHand({ k, bitten: true, gone: false });
    playCrackle(mute, { ms: 150, strain: 0.7 });
    flow.after(flow.reduce ? 500 : 1250, () => {
      playCrackle(mute, { ms: 120, strain: 0.4 });
      setHand({ k, bitten: true, gone: true });
    });
    flow.after(flow.reduce ? 650 : 1620, () => {
      setHand(null);
      setEaten((e) => [...e, k]);
      flow.pct(7 + (eaten.length + 1) * 3);
    });
  };
  const readIt = () => {
    playRustle(mute, { ms: 420 });
    flow.open();
  };

  const left = [0, 1, 2, 3, 4, 5].filter((k) => !eaten.includes(k));
  const phase = !open ? "shut" : hand ? (hand.bitten ? "bitten" : "held") : left.length ? "open" : "empty";
  const hint = !shown || preview || flow.letter ? null : phase === "shut" ? s.lift : phase === "open" ? (eaten.length === 0 ? s.pick : left.length === 1 ? s.last : null) : phase === "held" && eaten.length < 2 ? s.bite : null;
  const next = phase === "shut" ? raise : phase === "open" ? () => pick(left[0]) : phase === "held" ? bite : phase === "empty" ? readIt : null;

  return (
    <GiftShell
      flow={flow}
      data={data}
      id="box-of-chocolates"
      phase={phase}
      room="#120805"
      songAt="77%" // on the bare table
      ink="#FFF0DC"
      rootRef={root}
      next={next}
      dim="rgba(12,5,3,.62)"
      letter={
        <StepNote
          data={data}
          mode={mode}
          flow={flow}
          accent={data.accentColor}
          tone="light"
          limit={225}
          size="calc(4.8*var(--u))"
          enter={{ initial: { opacity: 0, y: 30, rotateX: -18 }, animate: { opacity: 1, y: 0, rotateX: 0 }, exit: { opacity: 0, y: -24 } }}
          onStep={() => playRustle(mute, { ms: 220 })}
          onEvent={onEvent}
          onReact={onReact}
          onMakeOne={onMakeOne}
          card={({ inner }) => <Leaflet>{inner}</Leaflet>}
          photo={(p) => (
            <figure className="m-0 flex flex-col items-center">
              <img src={p.url} alt={p.alt ?? ""} draggable={false} className="block w-full object-cover" style={{ aspectRatio: p.width && p.height && p.width > p.height ? "4 / 3" : "4 / 5", maxHeight: "46cqh", boxShadow: "0 0 0 1.5px #b98a3e" }} />
              {p.caption ? (
                <figcaption className="mt-[calc(4*var(--u))] text-center text-[calc(4.3*var(--u))] leading-[1.3] italic [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-display)" }}>
                  {p.caption}
                </figcaption>
              ) : null}
            </figure>
          )}
        />
      }
    >
      <Scene stage={stage} shown={shown} lean={flow.letter ? 1.05 : 1} plates={[{ name: "open", show: 1 }]}>
        <Light still={flow.still} />
        <Cut name="leaf" show={flow.letter ? 0 : 1} fade={0.25} />
        {left.map((k) => (
          <Sweet key={`${flow.run}-${k}`} k={k} stage={stage} there={hand?.k !== k} can={open && !hand} label={s.take(s.names[k])} onPick={() => pick(k)} />
        ))}
        {shown && phase === "open" && eaten.length === 0 && !preview ? <Cue from={placeOf(ART, "choc2")} still={flow.still} delay={1.2} /> : null}
        <Lid lift={lift} side={side} off={off} name={data.recipientName} />
        {!open ? <button type="button" aria-label={s.grab} className={`absolute rounded-[90px] outline-none focus-visible:ring-[8px] focus-visible:ring-[rgba(255,226,160,.85)] ${lifting ? "cursor-grabbing" : "cursor-grab"}`} style={{ left: 846, top: 500, width: 708, height: 560, touchAction: "none" }} {...lidGrab} data-testid="choc-lid" /> : null}
        {shown && !open && !lifting ? <Cue from={{ x: 1200, y: 900 }} to={{ x: 1200, y: 620 }} still={flow.still} delay={1.1} /> : null}
        {open && !hand ? <button type="button" aria-label={s.note} className="absolute cursor-pointer rounded-[24px] outline-none focus-visible:ring-[8px] focus-visible:ring-[rgba(255,226,160,.85)]" style={{ left: 1060, top: 325, width: 385, height: 185 }} onClick={readIt} data-testid="choc-leaf" /> : null}

        <div aria-hidden="true" className="pointer-events-none absolute" style={{ left: -400, top: -400, width: ART.w + 800, height: ART.h + 800, background: "radial-gradient(circle at 50% 45%, rgba(10,4,2,.5), rgba(10,4,2,.84) 60%)", opacity: hand ? 1 : 0, transition: "opacity .45s ease" }} />
        <AnimatePresence>{hand ? <InHand key={`hand-${hand.k}`} hand={hand} still={flow.still} /> : null}</AnimatePresence>
      </Scene>

      {hand ? <button type="button" aria-label={s.eat} className="absolute inset-0 z-10 cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-white/60 focus-visible:ring-inset" onClick={bite} data-testid="choc-bite" /> : null}
      <Over stage={stage} at={{ x: 1200, y: 1010 }} className="pointer-events-none z-20 flex w-[min(86cqw,520px)] -translate-x-1/2 justify-center">
        <AnimatePresence mode="wait">{hand && !hand.gone ? <Title key={`line-${hand.k}`} eyebrow={s.names[hand.k]} line={lines[hand.k]} still={flow.still} delay={0.35} size={0.86} testid="choc-line" /> : null}</AnimatePresence>
      </Over>
      <Over stage={stage} at={{ x: 1200, y: 1240 }} className="z-10 -translate-x-1/2">
        {phase === "empty" && !flow.letter ? (
          <ReadButton onClick={readIt} still={flow.still} delay={0.4}>
            {s.note}
          </ReadButton>
        ) : null}
      </Over>
      <Hint text={hint} at="bottom" delay={phase === "shut" ? 0.8 : phase === "held" ? 1.6 : 0.5} />
      <span className="sr-only">{giftString(data.locale, "coverFor", { name: data.recipientName })}</span>
    </GiftShell>
  );
}

type MV = ReturnType<typeof useMotionValue<number>>;

/** The lid, their name in gold on it, coming up with the finger and then away over the reader's head. */
function Lid({ lift, side, off, name }: { lift: MV; side: MV; off: MV; name: string }) {
  const x = useTransform(() => side.get() * (1 + off.get()));
  const y = useTransform(() => -150 * lift.get() - 1750 * off.get());
  const scale = useTransform(() => 1 + 0.16 * lift.get() + 0.7 * off.get());
  const rotate = useTransform(() => side.get() / 46 - 6 * off.get());
  const shade = useTransform(lift, (v) => clamp(1 - v * 2.4, 0, 1));
  const gone = useTransform(off, (v) => (v >= 1 ? "hidden" : "visible"));
  const size = Math.min(118, 470 / Math.max(3.2, name.length * 0.46));
  return (
    <motion.div className="pointer-events-none absolute inset-0" style={{ visibility: gone }}>
      <motion.div className="absolute inset-0" style={{ opacity: shade, x: useTransform(x, (v) => v * 0.4) }}>
        <Cut name="lid" />
      </motion.div>
      <motion.div className="absolute inset-0" style={{ x, y, scale, rotate, transformOrigin: `${LID.x}px ${LID.y}px` }}>
        <Cut name="lid-up" />
        <span className="absolute grid place-items-center whitespace-nowrap" style={{ left: 940, top: 770, width: 520, height: 130, transform: "rotate(-4deg)", fontFamily: "var(--gift-font-hand)", fontWeight: 700, fontSize: size, lineHeight: 1 }} data-testid="choc-name">
          <span style={{ color: "transparent", backgroundImage: "linear-gradient(170deg, #fff0bd 8%, #e2b35a 38%, #a8752a 58%, #f1cf83 82%)", backgroundClip: "text", WebkitBackgroundClip: "text", filter: "drop-shadow(0 2px 1px rgba(60,8,8,.65))", padding: "0 .12em" }}>{name}</span>
        </span>
      </motion.div>
    </motion.div>
  );
}

/** One in its paper cup. Pulled or tapped, it comes. */
function Sweet({ k, stage, there, can, label, onPick }: { k: number; stage: Stage; there: boolean; can: boolean; label: string; onPick: () => void }) {
  const at = placeOf(ART, `choc${k}`);
  const grab = useGrab(stage, {
    start: () => can,
    move: (g) => {
      if (Math.hypot(g.dx, g.dy) > 34) onPick();
    },
    tap: onPick,
  });
  return (
    <>
      <Cut name={`choc-${k}`} show={there ? 1 : 0} />
      {can ? <button type="button" aria-label={label} className="absolute cursor-pointer rounded-full outline-none focus-visible:ring-[7px] focus-visible:ring-[rgba(255,226,160,.9)]" style={{ left: at.x - 80, top: at.y - 76, width: 160, height: 146, touchAction: "none" }} {...grab} data-testid={`choc-${k}`} /> : null}
    </>
  );
}

/** Between two fingers, close to the eye. */
function InHand({ hand, still }: { hand: Hand; still: boolean }) {
  const { k, bitten, gone } = hand;
  const from = placeOf(ART, `choc${k}`);
  const small = { x: from.x - HOLD.x, y: from.y - HOLD.y, scale: 0.4 };
  return (
    <motion.div className="pointer-events-none absolute inset-0" style={{ transformOrigin: `${HOLD.x}px ${HOLD.y}px` }} initial={still ? { opacity: 0 } : small} animate={gone ? { x: 0, y: 26, scale: 1.2, opacity: 0 } : { x: 0, y: 0, scale: 1.52, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0.15 : gone ? 0.26 : 0.55, ease: gone ? [0.5, 0, 0.8, 0.5] : [0.2, 0.9, 0.3, 1.06] }} data-held={k}>
      <motion.div className="absolute inset-0" style={{ transformOrigin: `${HOLD.x}px ${HOLD.y}px` }} animate={still ? undefined : bitten ? { rotate: [0, -5, 2, 0], y: [0, 16, -4, 0], scale: [1, 0.955, 1.01, 1] } : { rotate: [0, 1.4, 0, -1.4, 0] }} transition={bitten ? { duration: 0.42 } : { duration: 6, repeat: Infinity, ease: "easeInOut" }}>
        {/* the whole one stays under the bitten one until it is there: the light does not jump */}
        <Cut name={`bite-${k}`} show={bitten ? 1 : 0} />
        <Cut name={`big-${k}`} show={bitten ? 0 : 1} />
      </motion.div>
      {bitten && !still ? <Burst at={{ x: HOLD.x + BITE.x, y: HOLD.y + BITE.y }} count={16} reach={120} fall={150} colors={CRUMBS[k]} size={CRUMB_SIZE} seed={k + 3} paper ms={900} /> : null}
    </motion.div>
  );
}

/** Two candles, out of the picture's way; their light on the wood is never quite still. */
function Light({ still }: { still: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <style>{`.bc-glow{animation:bc-glow var(--d) ease-in-out var(--o) infinite}@keyframes bc-glow{0%,100%{opacity:.35}24%{opacity:.8}41%{opacity:.45}63%{opacity:.9}82%{opacity:.5}}@media (prefers-reduced-motion: reduce){.bc-glow{animation:none;opacity:.5}}`}</style>
      {[
        { x: 300, y: 190, d: 3.3, o: 0 },
        { x: 2232, y: 70, d: 2.7, o: -1.2 },
      ].map((f) => (
        <span key={f.x} className={still ? undefined : "bc-glow"} style={{ position: "absolute", left: f.x - 760, top: f.y - 760, width: 1520, height: 1520, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,96,.3) 0%, rgba(255,146,56,.11) 36%, transparent 66%)", mixBlendMode: "screen", opacity: 0.5, "--d": `${f.d}s`, "--o": `${f.o}s` } as never} />
      ))}
    </div>
  );
}

/** The leaflet that comes with every good box: ivory card, a gold line round it, a fold across the middle. */
function Leaflet({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex max-h-full w-[min(82cqw,440px)] flex-col" style={{ background: "linear-gradient(to bottom, #fbf4e4 0%, #f6ecd6 49.4%, #e6d8bb 50%, #f8f0de 50.8%, #f7eedb 100%)", color: "#46201a", borderRadius: "calc(.8*var(--u))", boxShadow: "0 calc(3*var(--u)) calc(10*var(--u)) rgba(0,0,0,.6)", padding: "calc(10*var(--u)) calc(8.5*var(--u)) calc(9*var(--u))" }}>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: PAPER_GRAIN, mixBlendMode: "multiply", opacity: 0.8 }} />
      <span aria-hidden="true" className="pointer-events-none absolute" style={{ inset: "calc(2.6*var(--u))", border: "1.5px solid #b98a3e", opacity: 0.85 }} />
      <span aria-hidden="true" className="pointer-events-none absolute" style={{ inset: "calc(3.6*var(--u))", border: "0.75px solid #b98a3e", opacity: 0.6 }} />
      <div className="relative flex min-h-0 flex-col">{children}</div>
    </div>
  );
}
