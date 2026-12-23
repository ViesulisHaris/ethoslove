"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import type { TemplateProps } from "../types";
import { PAPER_GRAIN } from "../_shared/cover-kit";
import { playEnvelope, playRustle, playSparkle, playThunk, playTing, playTink, playWhoosh } from "../_shared/night/sfx";
import { Cue, GiftShell, Hint, Over, ReadButton, StepNote, useFlow } from "../_shared/scene/kit";
import { Cut, Scene, useArt, useGrab, useSceneStage, useStage } from "../_shared/scene/stage";
import { clamp } from "../_shared/scene/fit";
import { fieldsSchema, type StockingFields } from "./schema";
import { ART } from "./art-map";
import { down, held, inside, LETTER, MOUTH, notesFor, THINGS, under, wayOut, type Place, type Thing } from "./things";

const S = {
  en: { pull: "pull it out", next: "there is more in there", deep: "something is right at the bottom", set: "tap to put it down", read: "unroll the letter", grab: "Pull something out of the stocking", put: "Put it down", ours: ["something sweet, like you", "an orange, because it is Christmas", "one coin, good for one long hug", "a small man to keep you company", "the good things come in small boxes"] },
  es: { pull: "tira para sacarlo", next: "hay más cosas dentro", deep: "queda algo en el fondo", set: "toca para dejarlo", read: "desenrollar la carta", grab: "Saca algo del calcetín", put: "Déjalo en la chimenea", ours: ["algo dulce, como tú", "una naranja, que es Navidad", "una moneda que vale por un abrazo largo", "un hombrecito para hacerte compañía", "lo bueno viene en cajas pequeñas"] },
};

const HOOK = { x: 1120, y: 352 };
const FOCUS = { x: 1212, y: 893, w: 700, h: 1414 };
const CUFF = { x: 1120, y: 607, w: 262, h: 120 };

type Phase = "in" | "coming" | "held" | "setting";

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<StockingFields>) {
  const s = S[data.locale] ?? S.en;
  const notes = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    return notesFor(parsed.success ? parsed.data.notes : [], s.ours);
  }, [data.fields, s.ours]);

  const root = useRef<HTMLDivElement>(null);
  const stage = useStage(root, ART, FOCUS);
  const shown = useArt(ART, stage.phone, ["mantel", "stocking-5", "cane"]);

  const [phase, setPhase] = useState<Phase>("in");
  /** Which one is being taken out: all before it are on the hearth. */
  const [at, setAt] = useState(0);
  const [pulling, setPulling] = useState(false);
  const pull = useMotionValue(0);
  const side = useMotionValue(0);
  const sway = useMotionValue(0);
  const ready = useRef(0);

  const flow = useFlow(data, mode, onEvent, () => {
    pull.set(0);
    side.set(0);
    sway.set(0);
    setAt(0);
    setPhase("in");
    setPulling(false);
  });
  const mute = flow.audio.muted;
  const thing = THINGS[at];

  const swing = (by: number) => {
    if (flow.reduce) return;
    animate(sway, [sway.get(), by, -by * 0.62, by * 0.36, -by * 0.18, 0], { duration: 2, times: [0, 0.1, 0.32, 0.55, 0.78, 1], ease: "easeInOut" });
  };
  const sound = (t: Thing) => {
    if (t === "coin") playTing(mute, 5, 0.6);
    else if (t === "cane") playTink(mute, 6, "walk", 0.45);
    else if (t === "scroll") playSparkle(mute, { ms: 900 });
    else playEnvelope(mute, 0.8);
  };
  /** Its foot is over the edge: it is in the hand now. */
  const out = () => {
    if (phase !== "in" && phase !== "coming") return;
    setPulling(false);
    setPhase("held");
    ready.current = performance.now() + 550;
    playWhoosh(mute, { ms: 420 });
    flow.after(flow.reduce ? 0 : 260, () => sound(thing));
    swing(at % 2 ? -3.2 : 3.2);
    flow.pct(4 + at * 4);
  };
  const pullOut = () => {
    if (phase !== "in") return;
    flow.begin();
    setPhase("coming");
    playRustle(mute, { ms: 380 });
    animate(pull, wayOut(thing), { duration: flow.reduce ? 0.01 : 0.5, ease: [0.5, 0, 0.7, 1] }).then(() => outNow.current());
  };
  const outNow = useRef(out);
  useEffect(() => {
    outNow.current = out;
  });
  const setDown = () => {
    if (phase !== "held" || performance.now() < ready.current) return;
    if (at === LETTER) {
      playRustle(mute, { ms: 700 });
      flow.open();
      return;
    }
    setPhase("setting");
    flow.after(flow.reduce ? 0 : 430, () => {
      playThunk(mute);
      pull.set(0);
      side.set(0);
      setAt(at + 1);
      setPhase("in");
    });
  };
  const grab = useGrab(stage, {
    start: () => {
      if (phase !== "in") return false;
      flow.begin();
    },
    move: (g) => {
      if (phase !== "in") return;
      if (!pulling) {
        setPulling(true);
        playRustle(mute, { ms: 420 });
      }
      const far = wayOut(thing);
      const y = clamp(-g.dy, -20, far);
      pull.set(y);
      side.set(clamp(g.dx, -80, 80) * clamp(y / far, 0, 1));
      sway.set(clamp(g.dx / 60, -2.4, 2.4) * (1 - y / far) + clamp(y / far, 0, 1) * 0.6);
      if (y >= far) out();
    },
    end: () => {
      setPulling(false);
      if (phase !== "in") return;
      if (pull.get() > wayOut(thing) * 0.55) pullOut();
      else {
        animate(pull, 0, { duration: 0.35, ease: [0.3, 0, 0.3, 1] });
        animate(side, 0, { duration: 0.35 });
        swing(1.4);
      }
    },
    tap: pullOut,
  });

  const step = phase === "held" ? (at === LETTER ? "found" : "held") : phase === "setting" ? "setting" : "in";
  const hint = phase === "in" ? (at === 0 ? s.pull : at === LETTER ? s.deep : at === 1 ? s.next : null) : phase === "held" && at === 0 ? s.set : null;
  const looking = phase === "held";

  return (
    <GiftShell
      flow={flow}
      data={data}
      id="the-stocking"
      phase={step}
      room="#170806"
      songAt="calc(100% - 42px)" // on the hearth
      ink="#FFF1DC"
      rootRef={root}
      next={phase === "in" ? pullOut : phase === "held" ? setDown : null}
      dim="rgba(14,5,3,.66)"
      letter={
        <StepNote
          data={data}
          mode={mode}
          flow={flow}
          accent={data.accentColor}
          tone="light"
          limit={230}
          size="calc(4.7*var(--u))"
          enter={{ initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }}
          onStep={() => playRustle(mute, { ms: 260 })}
          onEvent={onEvent}
          onReact={onReact}
          onMakeOne={onMakeOne}
          card={({ inner, index }) => (
            <Parchment still={flow.still} slow={index === 0}>
              {inner}
            </Parchment>
          )}
          photo={(p) => (
            <figure className="m-0 flex flex-col items-center">
              <img src={p.url} alt={p.alt ?? ""} draggable={false} className="block w-full object-cover" style={{ aspectRatio: p.width && p.height && p.width > p.height ? "4 / 3" : "4 / 5", maxHeight: "46cqh", boxShadow: "0 0 0 calc(1.4*var(--u)) #fffaf0, 0 calc(1*var(--u)) calc(4*var(--u)) calc(1*var(--u)) rgba(70,35,10,.35)" }} />
              {p.caption ? (
                <figcaption className="mt-[calc(4*var(--u))] text-center text-[calc(5.4*var(--u))] leading-[1.15] [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-hand)" }}>
                  {p.caption}
                </figcaption>
              ) : null}
            </figure>
          )}
        />
      }
    >
      <Scene stage={stage} shown={shown} lean={flow.letter ? 1.05 : 1} plates={[{ name: "mantel", show: 1 }]}>
        {/* Still in the stocking: behind it, so its cuff is in front of them. */}
        {phase === "held" || phase === "setting" ? null : <Item key={`in-${at}`} thing={thing} from={at === 0 ? inside(thing) : under(thing)} to={inside(thing)} pull={pull} side={side} still={flow.still} />}
        <motion.div className="absolute inset-0" style={{ rotate: sway, transformOrigin: `${HOOK.x}px ${HOOK.y}px` }}>
          {/* The fuller one goes away over the flatter one: there is never a moment with neither. */}
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <Cut key={n} name={`stocking-${n}`} show={n === 5 - Math.min(5, at + (looking || phase === "setting" ? 1 : 0)) ? 1 : 0} fade={n > 5 - at - 1 ? 0.45 : 0} />
          ))}
          <Name name={data.recipientName} />
        </motion.div>
        <Fire still={flow.still} />
        <div aria-hidden="true" className="pointer-events-none absolute" style={{ left: -400, top: -400, width: ART.w + 800, height: ART.h + 800, background: "radial-gradient(circle at 50% 44%, rgba(12,4,2,.3), rgba(12,4,2,.74) 60%)", opacity: looking ? 1 : 0, transition: "opacity .5s ease" }} />
        {THINGS.slice(0, LETTER).map((t, i) => (i < at || (i === at && phase === "setting") ? <Down key={`${flow.run}-${t}`} thing={t} index={i} still={flow.still} /> : null))}
        {looking && !(flow.letter && at === LETTER) ? <Held key={`held-${at}`} thing={thing} pull={pull.get()} side={side.get()} still={flow.still} /> : null}
        {phase === "in" ? <button type="button" aria-label={s.grab} className={`absolute rounded-[60px] outline-none focus-visible:ring-[8px] focus-visible:ring-[rgba(255,226,160,.85)] ${pulling ? "cursor-grabbing" : "cursor-grab"}`} style={{ left: MOUTH.x - 200, top: 330, width: 400, height: 470, touchAction: "none" }} {...grab} data-testid="stocking-pull" /> : null}
        {shown && phase === "in" && !pulling && at < 2 ? <Cue from={{ x: MOUTH.x + 30, y: 470 }} to={{ x: MOUTH.x + 30, y: 200 }} still={flow.still} delay={at ? 1.4 : 0.9} /> : null}
      </Scene>

      {looking && !flow.letter ? (
        <>
          <button type="button" aria-label={at === LETTER ? s.read : s.put} className="absolute inset-0 z-10 cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-white/60 focus-visible:ring-inset" onClick={setDown} data-testid="stocking-set" />
          <Over stage={stage} at={{ x: 1200, y: 1010 }} className="pointer-events-none z-20 w-[min(82cqw,420px)] -translate-x-1/2">
            {at === LETTER ? (
              <div className="flex justify-center pt-[calc(4*var(--u))]">
                <ReadButton onClick={setDown} still={flow.still} delay={0.5}>
                  {s.read}
                </ReadButton>
              </div>
            ) : (
              <Label key={at} still={flow.still}>
                {notes[at]}
              </Label>
            )}
          </Over>
        </>
      ) : null}
      <Hint text={shown && !flow.letter ? hint : null} at={phase === "held" ? "bottom" : "top"} offset={phase === "held" ? undefined : `${Math.max(20, stage.fit.y + 120 * stage.fit.s).toFixed(0)}px`} delay={phase === "held" ? 1.6 : 0.6} />
    </GiftShell>
  );
}

/** What is next, in the stocking: up it comes with the finger. */
function Item({ thing, from, to, pull, side, still }: { thing: Thing; from: Place; to: Place; pull: ReturnType<typeof useMotionValue<number>>; side: ReturnType<typeof useMotionValue<number>>; still: boolean }) {
  const y = useTransform(pull, (v) => -v);
  return (
    <motion.div className="absolute inset-0" style={{ y, x: side }}>
      <motion.div className="absolute inset-0" initial={still ? false : { y: from.y - to.y }} animate={{ y: 0 }} transition={{ delay: 0.25, duration: 0.55, ease: [0.2, 0.9, 0.3, 1.15] }}>
        <Cut name={thing} style={{ transform: `translate(${to.x}px, ${to.y}px) rotate(${to.rotate}deg)` }} />
      </motion.div>
    </motion.div>
  );
}

const toStyle = (p: Place) => ({ x: p.x, y: p.y, scale: p.scale, rotate: p.rotate });

/** In the hand: up from the stocking to the reader. */
function Held({ thing, pull, side, still }: { thing: Thing; pull: number; side: number; still: boolean }) {
  const [l, t, w, h] = ART.cuts[thing];
  const from = inside(thing);
  return (
    <motion.img
      src={`/art/${ART.slug}/${thing}.webp`}
      alt=""
      draggable={false}
      className="pointer-events-none absolute max-w-none"
      style={{ left: l, top: t, width: w, height: h, filter: "drop-shadow(0 18px 22px rgba(0,0,0,.45))" }}
      initial={still ? toStyle(held(thing)) : { ...toStyle(from), x: from.x + side, y: from.y - pull }}
      animate={toStyle(held(thing))}
      transition={{ duration: 0.62, ease: [0.2, 0.85, 0.25, 1] }}
      data-held={thing}
    />
  );
}

/** Set down on the hearth with the others. */
function Down({ thing, index, still }: { thing: Thing; index: number; still: boolean }) {
  const [l, t, w, h] = ART.cuts[thing];
  const p = down(thing, index);
  const foot = { x: l + w / 2 + p.x, y: t + h / 2 + p.y + (h * p.scale) / 2 };
  return (
    <>
      <motion.span aria-hidden="true" className="pointer-events-none absolute rounded-[50%]" style={{ left: foot.x - w * 0.42, top: foot.y - 15, width: w * 0.84, height: 26, background: "radial-gradient(closest-side, rgba(8,3,1,.8), rgba(8,3,1,.45) 55%, transparent)" }} initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.2 }} />
      <motion.img src={`/art/${ART.slug}/${thing}.webp`} alt="" draggable={false} className="pointer-events-none absolute max-w-none" style={{ left: l, top: t, width: w, height: h }} initial={still ? false : toStyle(held(thing))} animate={toStyle(p)} transition={{ duration: 0.44, ease: [0.45, 0, 0.7, 1] }} data-down={thing} />
    </>
  );
}

/** Their name, sewn on the cuff in red wool. */
function Name({ name }: { name: string }) {
  const size = Math.min(104, CUFF.w / Math.max(2.4, name.length * 0.44));
  return (
    <div className="pointer-events-none absolute grid place-items-center text-center" style={{ left: CUFF.x - CUFF.w / 2, top: CUFF.y - CUFF.h / 2, width: CUFF.w, height: CUFF.h }} data-testid="stocking-name">
      <span className="whitespace-nowrap" style={{ fontFamily: "var(--gift-font-hand)", fontWeight: 700, fontSize: size, lineHeight: 1, color: "#9c1a1c", WebkitTextStroke: `${(size * 0.022).toFixed(1)}px #9c1a1c`, textShadow: "0 -1.5px 0 rgba(255,150,120,.55), 0 2px 1px rgba(70,20,10,.55), 0 5px 7px rgba(60,20,10,.35)", transform: "rotate(-3deg)" }}>
        {name}
      </span>
    </div>
  );
}

/** The fire is under the picture, out of sight: only its light is on the bricks, and it moves. */
function Fire({ still }: { still: boolean }) {
  const { fit } = useSceneStage();
  return (
    <>
      <style>{`.stk-fire{animation:stk-fire 3.7s ease-in-out infinite}.stk-fire2{animation:stk-fire2 2.3s ease-in-out infinite}@keyframes stk-fire{0%,100%{opacity:.5}18%{opacity:.78}31%{opacity:.56}52%{opacity:.9}67%{opacity:.6}84%{opacity:.8}}@keyframes stk-fire2{0%,100%{opacity:.3}26%{opacity:.6}44%{opacity:.36}71%{opacity:.7}}@media (prefers-reduced-motion: reduce){.stk-fire,.stk-fire2{animation:none}}`}</style>
      <div aria-hidden="true" className={`pointer-events-none absolute ${still ? "" : "stk-fire"}`} style={{ left: fit.x0, top: 900, width: fit.x1 - fit.x0, height: 760, background: "radial-gradient(70% 90% at 50% 100%, rgba(255,136,40,.42), rgba(255,96,20,.14) 55%, transparent 78%)", mixBlendMode: "screen", opacity: 0.6 }} />
      <div aria-hidden="true" className={`pointer-events-none absolute ${still ? "" : "stk-fire2"}`} style={{ left: 760, top: 1080, width: 900, height: 560, background: "radial-gradient(60% 90% at 44% 100%, rgba(255,178,80,.36), transparent 72%)", mixBlendMode: "screen", opacity: 0.45 }} />
    </>
  );
}

/** What it says: a slip of paper on a thread. */
function Label({ children, still }: { children: ReactNode; still: boolean }) {
  return (
    <motion.div className="relative mx-auto w-fit max-w-full" initial={still ? false : { opacity: 0, y: -14, rotate: -5 }} animate={{ opacity: 1, y: 0, rotate: -1.5 }} transition={{ delay: 0.4, duration: 0.7, ease: [0.2, 0.9, 0.3, 1.2] }} data-testid="stocking-note">
      <span aria-hidden="true" className="absolute bottom-full left-1/2 h-[calc(9*var(--u))] w-[max(1.5px,calc(.4*var(--u)))] -translate-x-1/2" style={{ background: "linear-gradient(#b8332c, #7c1c18)" }} />
      <p className="relative px-[calc(7*var(--u))] py-[calc(4.4*var(--u))] text-center text-[max(21px,calc(6.6*var(--u)))] leading-[1.12] text-balance [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-hand)", fontWeight: 600, color: "#4a2114", background: "linear-gradient(165deg, #fdf4e0, #f0dfbf)", borderRadius: "calc(1.4*var(--u))", boxShadow: "0 calc(2*var(--u)) calc(6*var(--u)) rgba(0,0,0,.5)" }}>
        <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: PAPER_GRAIN, mixBlendMode: "multiply", opacity: 0.7 }} />
        <span className="relative">{children}</span>
      </p>
    </motion.div>
  );
}

/** The letter: a parchment with both ends still rolled, unrolled from the middle each time it is turned to. */
function Parchment({ children, still, slow }: { children: ReactNode; still: boolean; slow: boolean }) {
  const time = { duration: slow ? 0.95 : 0.55, ease: [0.3, 0.1, 0.2, 1] as const };
  const roll: CSSProperties = { left: "calc(-3.2*var(--u))", right: "calc(-3.2*var(--u))", height: "calc(7.4*var(--u))", borderRadius: "calc(3.7*var(--u))", background: "linear-gradient(to bottom, #8d6a3c 0%, #dcc08c 16%, #fbeecb 40%, #ead2a0 58%, #b08a52 84%, #6f4f28 100%)", boxShadow: "0 calc(1.4*var(--u)) calc(3*var(--u)) rgba(0,0,0,.45)" };
  const end: CSSProperties = { width: "calc(3*var(--u))", top: 0, bottom: 0, background: "radial-gradient(60% 46% at 50% 50%, #5a3d1d 0 30%, #a37c46 34% 56%, #6b4a24 60% 74%, transparent 78%)", opacity: 0.55 };
  return (
    <div className="relative flex max-h-full w-[min(80cqw,430px)] flex-col" style={{ paddingBlock: "calc(3.7*var(--u))" }}>
      <motion.div
        className="relative flex min-h-0 flex-col"
        style={{ background: "linear-gradient(90deg, #e2c896 0, #f6e6c2 7%, #fbf0d6 50%, #f5e4be 93%, #dcc08c 100%)", color: "#40260f", padding: "calc(9*var(--u)) calc(7*var(--u))" }}
        initial={still ? false : { clipPath: "inset(46% 0% 46% 0%)" }}
        animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
        transition={time}
      >
        <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: PAPER_GRAIN, mixBlendMode: "multiply" }} />
        <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(90,55,15,.42), transparent 9%, transparent 91%, rgba(90,55,15,.42))" }} />
        <div className="relative flex min-h-0 flex-col">{children}</div>
      </motion.div>
      <motion.div aria-hidden="true" className="absolute" style={roll} initial={still ? false : { top: "44%" }} animate={{ top: "0%" }} transition={time}>
        <span className="absolute left-0 rounded-l-full" style={end} />
        <span className="absolute right-0 rounded-r-full" style={end} />
      </motion.div>
      <motion.div aria-hidden="true" className="absolute" style={roll} initial={still ? false : { bottom: "44%" }} animate={{ bottom: "0%" }} transition={time}>
        <span className="absolute left-0 rounded-l-full" style={end} />
        <span className="absolute right-0 rounded-r-full" style={end} />
      </motion.div>
    </div>
  );
}
