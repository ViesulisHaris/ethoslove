"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import type { TemplateProps } from "../types";
import { PAPER_GRAIN } from "../_shared/cover-kit";
import { playCrackle, playEnvelope, playRustle, playSnap, playSparkle, playTear, playThunk, playTing, playWhoosh } from "../_shared/night/sfx";
import { Burst, Cue, GiftShell, Hint, Over, ReadButton, StepNote, useFlow } from "../_shared/scene/kit";
import { cornersOf, Cut, OnQuad, Scene, useArt, useGrab, useSceneStage, useStage, useTween } from "../_shared/scene/stage";
import { clamp } from "../_shared/scene/fit";
import { fieldsSchema, type CrackerFields } from "./schema";
import { ART } from "./art-map";

const S = {
  en: { pull: (n: string) => `${n} is holding the other end. pull yours`, hard: "harder", crown: "put the crown on", suits: "it suits you", joke: "now the joke", turn: "turn it around", down: "tap to put it down", read: "read the letter", grab: "Pull the cracker", put: "Put the paper crown on", see: "Read the joke", flip: "Turn the slip around for the answer", back: "Put the slip down", open: "Unroll the letter", ours: { joke: "What do you get if you cross a snowman with a vampire?", answer: "Frostbite." } },
  es: { pull: (n: string) => `${n} sujeta la otra punta. tira de la tuya`, hard: "más fuerte", crown: "ponte la corona", suits: "te queda bien", joke: "ahora, el chiste", turn: "dale la vuelta", down: "toca para dejarlo", read: "leer la carta", grab: "Tira del cracker", put: "Ponte la corona de papel", see: "Lee el chiste", flip: "Dale la vuelta al papelito", back: "Deja el papelito", open: "Desenrolla la carta", ours: { joke: "¿Qué hace una abeja en el gimnasio?", answer: "Zumba." } },
};

const FOCUS = { x: 1200, y: 940, w: 690, h: 1330 };
const [MX, MY] = ART.at.mid;
/** It lies a little across the table: this many degrees. */
const LEAN = 7.7;
/** How far a finger has to pull before it goes. */
const REACH = 185;
const BITS = { red: ["#c21f27", "#e8c26a", "#f6ead2", "#8e1218"], green: ["#1f7a4c", "#e8c26a", "#f6ead2", "#0f4a2c"], navy: ["#2b4aa8", "#e8c26a", "#f6ead2", "#182a66"], gold: ["#e0b352", "#fff0c4", "#b03038", "#a87a26"] } as const;
/** Where the crown's rim is in its own picture: the middle of its front edge, and how wide it is. */
const RIM = { x: 118, y: 197, w: 236 };

type Fell = { readonly name: string; readonly x: number; readonly y: number; readonly r: number; readonly peak: number; readonly delay: number };
const SLIP: Fell = { name: "slip", x: 4, y: 92, r: -2, peak: 330, delay: 0.05 };
const ROLL: Fell = { name: "roll", x: -8, y: 232, r: 3, peak: 250, delay: 0.1 };

type Joke = "table" | "up" | "turned";

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<CrackerFields>) {
  const s = S[data.locale] ?? S.en;
  const fields = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    return parsed.success ? parsed.data : fieldsSchema.parse({});
  }, [data.fields]);
  const own = fields.joke.trim();
  const joke = own ? { joke: own, answer: fields.answer.trim() || "…" } : s.ours;
  const crownName = fields.paper === "red" || fields.paper === "navy" ? "crown-yellow" : "crown-scarlet";
  const CROWN = useMemo<Fell>(() => ({ name: crownName, x: -4, y: 6, r: -4, peak: 430, delay: 0 }), [crownName]);

  const root = useRef<HTMLDivElement>(null);
  const stage = useStage(root, ART, FOCUS);
  const shown = useArt(ART, stage.phone, ["table", `whole-${fields.paper}`]);
  const { fit } = stage;

  const preview = mode === "preview";
  const [gone, setGone] = useState(preview);
  /** What fell out has come to rest and can be taken. */
  const [landed, setLanded] = useState(preview);
  const [tried, setTried] = useState(false);
  const [held, setHeld] = useState(false);
  const [crowned, setCrowned] = useState(false);
  const [at, setAt] = useState<Joke>("table");
  const [told, setTold] = useState(false);
  const [suits, setSuits] = useState(false);

  const pull = useMotionValue(0);
  const side = useRef(1);
  const auto = useTween();
  const notch = useRef(0);
  const lift = useMotionValue(0);

  const flow = useFlow(data, mode, onEvent, () => {
    auto.stop();
    pull.set(0);
    lift.set(0);
    notch.current = 0;
    setGone(false);
    setLanded(false);
    setTried(false);
    setHeld(false);
    setCrowned(false);
    setSuits(false);
    setAt("table");
    setTold(false);
  });
  const mute = flow.audio.muted;

  const bang = () => {
    if (gone) return;
    auto.stop();
    setGone(true);
    setHeld(false);
    playSnap(mute);
    playTear(mute, 170);
    flow.pct(10);
    const t = flow.reduce ? 0 : 1;
    flow.after(180 * t, () => playWhoosh(mute, { ms: 520 }));
    flow.after(980 * t, () => playEnvelope(mute, 0.5));
    flow.after(1080 * t, () => playThunk(mute));
    flow.after(1250 * t, () => setLanded(true));
  };
  /** The paper gives a little with every notch, and says so. */
  const strain = (t: number) => {
    pull.set(t);
    const n = Math.floor(t * 5);
    if (n > notch.current && t < 1) playCrackle(mute, { ms: 170, strain: t });
    notch.current = n;
    if (t >= 1) bang();
  };
  const tug = () => {
    if (gone) return;
    flow.begin();
    side.current = 1;
    auto.run(flow.reduce ? 1 : 850, (t) => strain(t * t));
  };
  const grab = useGrab(stage, {
    start: (g) => {
      if (gone) return false;
      flow.begin();
      auto.stop();
      side.current = g.x < MX ? -1 : 1;
      notch.current = 0;
    },
    move: (g) => {
      if (gone) return;
      if (!held) setHeld(true);
      // along the cracker, and away from its middle
      const d = (g.dx * 0.991 + g.dy * 0.134) * side.current;
      strain(clamp(d / REACH, 0, 1));
    },
    end: () => {
      setHeld(false);
      if (gone) return;
      setTried(true);
      animate(pull, 0, { type: "spring", stiffness: 420, damping: 13 });
    },
    tap: tug,
  });

  const wear = () => {
    if (crowned || !landed) return;
    flow.begin();
    setCrowned(true);
    setSuits(true);
    playRustle(mute, { ms: 420 });
    flow.after(flow.reduce ? 0 : 520, () => playSparkle(mute, { ms: 800 }));
    flow.after(2600, () => setSuits(false));
    flow.pct(16);
  };
  const crownGrab = useGrab(stage, {
    start: () => landed && !crowned,
    move: (g) => {
      lift.set(clamp(-g.dy / 420, 0, 1));
      if (g.dy < -420) wear();
    },
    end: () => {
      if (crowned) return;
      if (lift.get() > 0.35) wear();
      else animate(lift, 0, { duration: 0.35, ease: [0.4, 0, 0.6, 1] });
    },
    tap: wear,
  });

  const openRoll = () => {
    if (!landed) return;
    playRustle(mute, { ms: 700 });
    flow.open();
  };
  const jokeStep = () => {
    if (at === "table") {
      if (!landed) return;
      setAt("up");
      playEnvelope(mute, 0.7);
    } else if (at === "up") {
      setAt("turned");
      setTold(true);
      playRustle(mute, { ms: 260 });
      flow.after(flow.reduce ? 0 : 520, () => playTing(mute, 4, 0.7));
      flow.pct(22);
    } else {
      setAt("table");
      playEnvelope(mute, 0.4);
    }
  };

  const phase = !gone ? "whole" : !landed ? "bang" : at !== "table" ? at : !crowned ? "crown" : !told ? "joke" : "roll";
  const hint = flow.letter ? null : phase === "whole" ? (held ? null : tried ? s.hard : s.pull(data.senderName)) : phase === "crown" ? s.crown : suits && at === "table" ? s.suits : phase === "joke" ? s.joke : phase === "up" ? s.turn : phase === "turned" ? s.down : null;
  const next = phase === "whole" ? tug : phase === "crown" ? wear : phase === "joke" || phase === "up" || phase === "turned" ? jokeStep : phase === "roll" ? openRoll : null;

  return (
    <GiftShell
      flow={flow}
      data={data}
      id="christmas-cracker"
      phase={phase}
      room="#120c0a"
      songAt="77%" // on the bare table
      ink="#FFF1DC"
      rootRef={root}
      next={next}
      dim="rgba(12,6,4,.64)"
      letter={
        <StepNote
          data={data}
          mode={mode}
          flow={flow}
          accent={data.accentColor}
          tone="light"
          limit={235}
          size="calc(4.8*var(--u))"
          enter={{ initial: { opacity: 0, y: 46, rotate: -2 }, animate: { opacity: 1, y: 0, rotate: 0 }, exit: { opacity: 0, y: -30, rotate: 1.5 } }}
          onStep={() => playRustle(mute, { ms: 240 })}
          onEvent={onEvent}
          onReact={onReact}
          onMakeOne={onMakeOne}
          card={({ inner }) => <Strip>{inner}</Strip>}
          photo={(p) => (
            <figure className="m-0 flex flex-col items-center">
              <img src={p.url} alt={p.alt ?? ""} draggable={false} className="block w-full object-cover" style={{ aspectRatio: p.width && p.height && p.width > p.height ? "4 / 3" : "4 / 5", maxHeight: "46cqh", boxShadow: "0 0 0 1px rgba(150,32,36,.55)" }} />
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
      <Scene stage={stage} shown={shown} lean={flow.letter ? 1.05 : 1} plates={[{ name: "table", show: 1 }]}>
        <Candles still={flow.still} />
        {gone ? (
          <>
            <Half name={`left-${fields.paper}`} x={-150} y={-58} r={-17} still={flow.still} />
            <Half name={`right-${fields.paper}`} x={172} y={34} r={14} still={flow.still} />
          </>
        ) : (
          <Whole name={`whole-${fields.paper}`} pull={pull} side={side} still={flow.reduce} />
        )}
        {gone && !flow.still ? <Bang colors={BITS[fields.paper]} /> : null}
        {gone ? (
          <>
            <Fallen key={`roll-${flow.run}`} it={ROLL} still={flow.still} away={flow.letter} />
            <Fallen key={`slip-${flow.run}`} it={SLIP} still={flow.still} away={at !== "table"}>
              <OnQuad corners={cornersOf(ART, "slip")} w={740} h={232} className="pointer-events-none">
                <Print joke={joke} small />
              </OnQuad>
            </Fallen>
            <Crown key={`crown-${flow.run}`} it={CROWN} lift={lift} worn={crowned} still={flow.still} />
          </>
        ) : null}

        {!gone ? <button type="button" aria-label={s.grab} className={`absolute rounded-[80px] outline-none focus-visible:ring-[8px] focus-visible:ring-[rgba(255,226,160,.85)] ${held ? "cursor-grabbing" : "cursor-grab"}`} style={{ left: 850, top: 690, width: 700, height: 380, transform: `rotate(${LEAN}deg)`, touchAction: "none" }} {...grab} data-testid="cracker-pull" /> : null}
        {landed && !crowned ? <button type="button" aria-label={s.put} className="absolute cursor-grab rounded-[60px] outline-none focus-visible:ring-[8px] focus-visible:ring-[rgba(255,226,160,.85)]" style={{ left: 1060, top: 620, width: 290, height: 236, touchAction: "none" }} {...crownGrab} data-testid="cracker-crown" /> : null}
        {landed && at === "table" ? <button type="button" aria-label={s.see} className="absolute cursor-pointer rounded-[30px] outline-none focus-visible:ring-[8px] focus-visible:ring-[rgba(255,226,160,.85)]" style={{ left: 975, top: 960, width: 460, height: 180 }} onClick={jokeStep} data-testid="cracker-slip" /> : null}
        {landed && at === "table" ? <button type="button" aria-label={s.open} className="absolute cursor-pointer rounded-[30px] outline-none focus-visible:ring-[8px] focus-visible:ring-[rgba(255,226,160,.85)]" style={{ left: 1060, top: 1240, width: 310, height: 170 }} onClick={openRoll} data-testid="cracker-roll" /> : null}

        {shown && !gone && !held ? <Cue from={{ x: 1440, y: 905 }} to={{ x: Math.min(fit.x1 - 40, 1660), y: 935 }} still={flow.still} delay={1.1} /> : null}
        {phase === "crown" && !preview ? <Cue from={{ x: 1205, y: 740 }} to={{ x: 1205, y: 440 }} still={flow.still} delay={0.7} /> : null}
        {phase === "joke" && !suits ? <Cue from={{ x: 1205, y: 1055 }} still={flow.still} delay={0.4} /> : null}
      </Scene>

      <AnimatePresence>
        {at !== "table" ? (
          <motion.div key="joke" className="absolute inset-0 z-20 grid place-items-center" style={{ background: "rgba(12,6,4,.55)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <button type="button" aria-label={at === "up" ? s.flip : s.back} className="absolute inset-0 cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-white/60 focus-visible:ring-inset" onClick={jokeStep} data-testid="cracker-joke" />
            <motion.div className="pointer-events-none relative w-[min(86cqw,480px)]" initial={flow.still ? false : { y: "16cqh", scale: 0.5, rotate: -8 }} animate={{ y: 0, scale: 1, rotate: at === "turned" ? 178 : -2 }} exit={{ y: "16cqh", scale: 0.5, opacity: 0 }} transition={{ duration: flow.still ? 0.01 : 0.62, ease: [0.3, 0.9, 0.3, 1.02] }}>
              <Print joke={joke} />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <Over stage={stage} at={{ x: 1210, y: 1452 }} className="z-10 -translate-x-1/2">
        {phase === "roll" && !flow.letter && !preview ? (
          <ReadButton onClick={openRoll} still={flow.still} delay={0.5}>
            {s.read}
          </ReadButton>
        ) : null}
      </Over>
      <div className="pointer-events-none absolute inset-0 z-[21]">
        <Hint text={shown && !preview ? hint : null} at="bottom" delay={phase === "whole" && !tried ? 0.9 : 0.35} />
      </div>
    </GiftShell>
  );
}

/** In one piece, and pulled: it grows longer, thinner, and begins to shake. */
function Whole({ name, pull, side, still }: { name: string; pull: MotionValue<number>; side: { readonly current: number }; still: boolean }) {
  const x = useTransform(pull, (t) => side.current * t * 20);
  const stretch = useTransform(pull, (t) => `rotate(${LEAN}deg) scale(${(1 + 0.085 * t).toFixed(4)}, ${(1 - 0.05 * t).toFixed(4)}) rotate(${-LEAN}deg)`);
  const shake = useTransform(pull, (t) => `${still ? 0 : (t * t * 4.2).toFixed(2)}px`);
  return (
    <motion.div className="absolute inset-0" style={{ x, y: useTransform(x, (v) => v * 0.13) }}>
      <style>{`.ck-shake{animation:ck-shake .11s linear infinite}@keyframes ck-shake{0%,100%{transform:translate(0,0)}25%{transform:translate(var(--a),calc(var(--a)*-.7))}50%{transform:translate(calc(var(--a)*-.8),calc(var(--a)*.5))}75%{transform:translate(calc(var(--a)*.4),var(--a))}}@media (prefers-reduced-motion: reduce){.ck-shake{animation:none}}`}</style>
      <motion.div className="ck-shake absolute inset-0" style={{ "--a": shake } as never}>
        <motion.div className="absolute inset-0" style={{ transform: stretch, transformOrigin: `${MX}px ${MY}px` }}>
          <Cut name={name} />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** One torn end, thrown to its side. */
function Half({ name, x, y, r, still }: { name: string; x: number; y: number; r: number; still: boolean }) {
  const left = x < 0;
  return (
    <motion.div className="absolute inset-0" style={{ transformOrigin: `${left ? 1010 : 1400}px ${left ? 845 : 900}px` }} initial={still ? false : { x: 0, y: 0, rotate: 0 }} animate={{ x, y, rotate: r }} transition={{ duration: 0.75, ease: [0.1, 0.85, 0.25, 1] }}>
      <Cut name={name} />
    </motion.div>
  );
}

/** The bang: a flash, a breath of smoke, and the paper everywhere. */
function Bang({ colors }: { colors: readonly string[] }) {
  return (
    <>
      <motion.span aria-hidden="true" className="pointer-events-none absolute rounded-full" style={{ left: MX - 420, top: MY - 420, width: 840, height: 840, background: "radial-gradient(circle, rgba(255,250,226,1) 0%, rgba(255,214,130,.75) 18%, rgba(255,170,70,.22) 44%, transparent 66%)", mixBlendMode: "screen" }} initial={{ opacity: 1, scale: 0.35 }} animate={{ opacity: 0, scale: 1.15 }} transition={{ duration: 0.42, ease: "easeOut" }} />
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.span key={i} aria-hidden="true" className="pointer-events-none absolute rounded-full" style={{ left: MX - 90, top: MY - 90, width: 180, height: 180, background: "radial-gradient(circle, rgba(226,216,204,.5), rgba(210,198,186,.18) 48%, transparent 70%)" }} initial={{ opacity: 0, x: 0, y: 0, scale: 0.3 }} animate={{ opacity: [0, 0.75, 0], x: (i - 2) * 78, y: -110 - (i % 2) * 70, scale: 2.1 + (i % 3) * 0.4 }} transition={{ duration: 1.7, times: [0, 0.14, 1], ease: "easeOut" }} />
      ))}
      <Burst at={{ x: MX, y: MY - 10 }} count={54} reach={470} fall={300} colors={colors} size={BIT_SIZE} seed={7} paper ms={1700} />
    </>
  );
}
const BIT_SIZE = [12, 26] as const;

const FLY = 1.05;
/** Up out of the bang, over, and down on the cloth, where its shadow meets it. */
function Fallen({ it, still, away, shade, children }: { it: Fell; still: boolean; away: boolean; /** How much of its shadow is under it: none once it is lifted. */ shade?: MotionValue<number>; children?: ReactNode }) {
  const [l, t, w, h] = (ART.cuts as Record<string, readonly number[]>)[`${it.name}-up`];
  const c = { x: l + w / 2, y: t + h / 2 };
  const down = { x: it.x, y: it.y, rotate: it.r, scale: 1 };
  return (
    <motion.div className="absolute inset-0" animate={{ opacity: away ? 0 : 1 }} initial={false} transition={{ duration: 0.18 }}>
      <motion.div
        className="absolute inset-0"
        style={{ transformOrigin: `${c.x}px ${c.y}px` }}
        initial={still ? false : { x: MX - c.x, y: MY - c.y, rotate: -190, scale: 0.35 }}
        animate={still ? down : { x: [MX - c.x, (MX - c.x + it.x) / 2, it.x], y: [MY - c.y, it.y - it.peak, it.y], rotate: [-190, -60, it.r], scale: [0.35, 1.18, 1] }}
        transition={{ delay: it.delay, duration: FLY, times: [0, 0.46, 1], ease: [[0.1, 0.7, 0.4, 1], [0.6, 0, 0.9, 0.7]] }}
      >
        <motion.div className="absolute inset-0" initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: it.delay + FLY - 0.1, duration: 0.14 }}>
          <motion.div className="absolute inset-0" style={{ opacity: shade ?? 1 }}>
            <Cut name={it.name} />
          </motion.div>
        </motion.div>
        <Cut name={`${it.name}-up`} />
        {children}
      </motion.div>
    </motion.div>
  );
}

/** The crown: from the cloth, up past the reader's eyes, and on. All that is left to see of it then is its rim. */
function Crown({ it, lift, worn, still }: { it: Fell; lift: MotionValue<number>; worn: boolean; still: boolean }) {
  const { fit } = useSceneStage();
  const up = `${it.name}-up`;
  const [l, t] = (ART.cuts as Record<string, readonly number[]>)[up];
  const rim = { x: l + RIM.x, y: t + RIM.y };
  const y = useTransform(lift, (v) => -v * 330);
  const scale = useTransform(lift, (v) => 1 + v * 0.7);
  const resting = useTransform(lift, (v) => 1 - Math.min(1, v * 9));
  const wide = fit.x1 - fit.x0;
  const on = { x: (fit.x0 + fit.x1) / 2 - rim.x, y: fit.y0 + (fit.y1 - fit.y0) * (wide > 1300 ? 0.075 : 0.06) - rim.y, scale: (wide * 1.5) / RIM.w };
  if (!worn)
    return (
      <motion.div className="absolute inset-0" style={{ y, scale, transformOrigin: `${rim.x}px ${rim.y}px` }}>
        <Fallen it={it} still={still} away={false} shade={resting} />
      </motion.div>
    );
  return (
    <motion.div className="pointer-events-none absolute inset-0" style={{ transformOrigin: `${rim.x}px ${rim.y}px` }} initial={still ? false : { x: it.x, y: it.y - lift.get() * 330, scale: 1 + lift.get() * 0.7, filter: "blur(0px) brightness(1) hue-rotate(0deg)" }} animate={{ ...on, filter: "blur(1.4px) brightness(1.5) hue-rotate(13deg)" }} transition={{ duration: still ? 0.01 : 0.85, ease: [0.45, 0, 0.25, 1] }} data-testid="cracker-worn">
      <Cut name={up} />
    </motion.div>
  );
}

/** The flames are painted; their light is not still. */
const FLAMES = [
  { x: 394, y: 236, d: 2.9, o: 0 },
  { x: 979, y: 348, d: 3.7, o: -1.3 },
  { x: 1425, y: 204, d: 3.2, o: -2.1 },
  { x: 2132, y: 314, d: 4.1, o: -0.6 },
];
function Candles({ still }: { still: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <style>{`.ck-glow{animation:ck-glow var(--d) ease-in-out var(--o) infinite}@keyframes ck-glow{0%,100%{opacity:.35}22%{opacity:.75}38%{opacity:.45}61%{opacity:.9}80%{opacity:.5}}@media (prefers-reduced-motion: reduce){.ck-glow{animation:none;opacity:.5}}`}</style>
      {FLAMES.map((f) => (
        <span key={f.x} className={still ? undefined : "ck-glow"} style={{ position: "absolute", left: f.x - 330, top: f.y - 300, width: 660, height: 660, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,196,104,.34) 0%, rgba(255,150,60,.12) 34%, transparent 64%)", mixBlendMode: "screen", opacity: 0.5, "--d": `${f.d}s`, "--o": `${f.o}s` } as never} />
      ))}
    </div>
  );
}

/** The slip: the question one way up, the answer the other. On the table it is the same print, small. */
function Print({ joke, small }: { joke: { joke: string; answer: string }; small?: boolean }) {
  const f = (n: number) => (small ? `${n * 9}px` : `calc(${n}*var(--u))`);
  const q = joke.joke.length > 60 ? 4.5 : 5.2;
  const line = <span aria-hidden="true" className="block" style={{ height: small ? 2 : 1, width: "34%", background: "rgba(158,34,38,.55)" }} />;
  return (
    <div className={`flex flex-col items-center justify-between text-center ${small ? "h-full w-full overflow-hidden" : ""}`} style={{ padding: small ? "14px 34px" : "calc(6*var(--u)) calc(6*var(--u))", gap: small ? 4 : "calc(4.5*var(--u))", color: "#4a1a16", fontFamily: "var(--gift-font-display)", background: small ? undefined : "linear-gradient(172deg, #fffaf0, #f3e8d2)", boxShadow: small ? undefined : "0 calc(3*var(--u)) calc(9*var(--u)) rgba(0,0,0,.55)", borderRadius: small ? undefined : 2, position: "relative" }} data-testid={small ? undefined : "cracker-print"}>
      {small ? null : <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: PAPER_GRAIN, mixBlendMode: "multiply", opacity: 0.8 }} />}
      {small ? null : <span aria-hidden="true" className="pointer-events-none absolute" style={{ inset: "calc(2*var(--u))", border: "1px solid rgba(158,34,38,.5)" }} />}
      <p className="relative m-0 leading-[1.24] text-balance [overflow-wrap:anywhere]" style={{ fontSize: f(q) }}>
        {joke.joke}
      </p>
      {line}
      <p className="relative m-0 leading-[1.24] text-balance italic [overflow-wrap:anywhere]" style={{ fontSize: f(joke.answer.length > 34 ? 4.8 : 5.8), transform: "rotate(180deg)" }}>
        {joke.answer}
      </p>
    </div>
  );
}

/** Cut with pinking shears, as the edge of the cracker's own paper is. */
const TEETH = 26;
const EDGE = `polygon(${[
  ...Array.from({ length: TEETH * 2 + 1 }, (_, i) => `${((i / (TEETH * 2)) * 100).toFixed(2)}% ${i % 2 ? "0px" : "calc(1.7*var(--u))"}`),
  ...Array.from({ length: TEETH * 2 + 1 }, (_, i) => `${(100 - (i / (TEETH * 2)) * 100).toFixed(2)}% ${i % 2 ? "100%" : "calc(100% - 1.7*var(--u))"}`),
].join(",")})`;
function Strip({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex max-h-full w-[min(80cqw,430px)] flex-col" style={{ filter: "drop-shadow(0 calc(3*var(--u)) calc(6*var(--u)) rgba(0,0,0,.5))" }}>
      <div className="relative flex min-h-0 flex-col" style={{ clipPath: EDGE, background: "linear-gradient(174deg, #fffaf0, #f4e9d4)", color: "#3f1d17", padding: "calc(10*var(--u)) calc(7.5*var(--u)) calc(9*var(--u))" }}>
        <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: PAPER_GRAIN, mixBlendMode: "multiply", opacity: 0.8 }} />
        <span aria-hidden="true" className="pointer-events-none absolute" style={{ inset: "calc(4.4*var(--u)) calc(3*var(--u))", borderTop: "1.5px solid rgba(168,36,40,.6)", borderBottom: "1.5px solid rgba(168,36,40,.6)" }} />
        <div className="relative flex min-h-0 flex-col">{children}</div>
      </div>
    </div>
  );
}
