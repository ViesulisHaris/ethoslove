"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import type { TemplateProps } from "../types";
import { hashString } from "../_shared/random";
import { PAPER_GRAIN } from "../_shared/cover-kit";
import { playCrunch, playEnvelope, playJingle, playRustle, playSparkle, playThunk, playTink, readyEffects } from "../_shared/night/sfx";
import { Cue, GiftShell, Hint, Over, ReadButton, Snow, StepNote, useFlow } from "../_shared/scene/kit";
import { artUrl, Cut, Scene, useArt, useGrab, useStage, type P2, type Stage } from "../_shared/scene/stage";
import { clamp, lerp } from "../_shared/scene/fit";
import { fieldsSchema, type SnowmanFields } from "./schema";
import { ART } from "./art-map";
import { SnowBall, Tracks, type BallHandle, type TrackHandle } from "./Ball";
import { Roller, type RollerEvents } from "./roller";
import { SignWords } from "./Sign";
import { BALLS, LAID, lies, near, SPOT, START, THINGS, worn, type Thing } from "./snow";

const S = {
  en: { roll: "roll it through the snow", more: ["keep rolling", "one more, a bit smaller", "and one for his head"], here: "that will do. roll it over here", lift: "big enough. lift it on", dress: "now dress him", rest: "almost done", read: "read the postcards", ball: "Roll the snowball", put: { coal: "Give him eyes and buttons of coal", carrot: "Give him a carrot nose", arms: "Give him two branches for arms", scarf: "Put his scarf on", hat: "Put his hat on" }, sign: (n: string) => `${n}'s snowman`, card: "Postcard" },
  es: { roll: "hazla rodar por la nieve", more: ["sigue rodando", "otra, un poco más pequeña", "y otra para la cabeza"], here: "ya vale. llévala hasta aquí", lift: "ya es bastante grande. ponla encima", dress: "ahora, vístelo", rest: "casi está", read: "leer las postales", ball: "Haz rodar la bola de nieve", put: { coal: "Ponle ojos y botones de carbón", carrot: "Ponle una zanahoria de nariz", arms: "Ponle dos ramas de brazos", scarf: "Ponle la bufanda", hat: "Ponle el sombrero" }, sign: (n: string) => `el muñeco de ${n}`, card: "Postal" },
};

const FOCUS = { x: 1200, y: 960, w: 700, h: 1300 };

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<SnowmanFields>) {
  const s = S[data.locale] ?? S.en;
  const fields = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    return parsed.success ? parsed.data : fieldsSchema.parse({});
  }, [data.fields]);
  const sign = fields.sign.trim() || s.sign(data.recipientName);
  const seed = hashString(`${data.recipientName}|${data.senderName}`);

  const root = useRef<HTMLDivElement>(null);
  const stage = useStage(root, ART, FOCUS);
  const shown = useArt(ART, stage.phone, ["garden", "man-1"]);
  const { fit } = stage;

  const preview = mode === "preview";
  /** How many balls stand; three, and he is there to be dressed. */
  const [stood, setStood] = useState(preview ? 3 : 0);
  const [full, setFull] = useState(false);
  const [busy, setBusy] = useState(false);
  const [rolling, setRolling] = useState(false);
  const [on, setOn] = useState<readonly Thing[]>(preview ? THINGS : []);
  const given = useRef<readonly Thing[]>(on);
  const [done, setDone] = useState(preview);
  /** Where a full one lies, for the dot that shows the way. */
  const [spot, setSpot] = useState<P2>(START);

  const ball = useRef<BallHandle>(null);
  const track = useRef<TrackHandle>(null);
  /** What the ball tells of itself, always to the latest of this gift. */
  const heard = useRef<RollerEvents | null>(null);
  /** This finger has had the ball: once it is taken off it to be put down, the same finger does not take the next one. */
  const taken = useRef(false);
  const roller = useRef<Roller | null>(null);

  const flow = useFlow(data, mode, onEvent, () => {
    track.current?.clear();
    setStood(0);
    setFull(false);
    setBusy(false);
    setRolling(false);
    given.current = [];
    setOn([]);
    setDone(false);
    ball.current?.show(true, 0);
    roller.current?.lay(0);
  });
  const mute = flow.audio.muted;
  useEffect(() => {
    if (preview) return;
    const it = new Roller({
      pose: (p) => ball.current?.pose(p),
      press: (a, b) => track.current?.press(a, b),
      grown: (size) => heard.current?.grown(size),
      full: (at) => heard.current?.full(at),
      still: (at) => heard.current?.still(at),
      placing: () => heard.current?.placing(),
      placed: (k) => heard.current?.placed(k),
      dropped: () => heard.current?.dropped(),
    });
    roller.current = it;
    it.lay(0);
    return () => it.stop();
  }, [preview]);
  useEffect(() => {
    roller.current?.look({ x0: fit.x0, x1: fit.x1, quick: flow.reduce });
  }, [preview, fit.x0, fit.x1, flow.reduce]);
  useEffect(() => {
    const { reduce } = flow;
    heard.current = {
      pose: () => undefined,
      press: () => undefined,
      grown: (size) => {
        playCrunch(mute, { ms: 300 });
        flow.pct(2 + (roller.current?.k ?? 0) * 4 + Math.round(size * 3));
      },
      full: (at) => {
        setFull(true);
        setSpot(at);
        playTink(mute, 4 + (roller.current?.k ?? 0), "walk", 0.5);
      },
      still: (at) => {
        setBusy(false);
        setSpot(at);
      },
      placing: () => {
        setBusy(true);
        setRolling(false);
      },
      placed: (k) => {
        playThunk(mute);
        // the one that stays comes up under this one, and only then does this one go: he is never without it
        setStood(k + 1);
        setFull(false);
        track.current?.fill();
        flow.pct(6 + k * 4);
        flow.after(reduce ? 0 : 280, () => ball.current?.show(false, reduce ? 0 : 200));
        if (k < 2)
          flow.after(reduce ? 60 : 520, () => {
            roller.current?.lay(k + 1);
            ball.current?.show(true, reduce ? 0 : 260);
            setBusy(false);
          });
        else flow.after(reduce ? 60 : 420, () => setBusy(false));
      },
      dropped: () => playThunk(mute),
    };
  });

  /** A tap or a key: it rolls about by itself till it is big enough, and then goes to its place. */
  const byItself = () => {
    const it = roller.current;
    if (stood > 2 || !it?.free || it.mode === "self" || busy) return;
    flow.begin();
    setBusy(true);
    it.go();
  };
  const grabBall = useGrab(stage, {
    start: () => {
      const it = roller.current;
      if (stood > 2 || !it?.free || (busy && it.mode !== "self")) return false;
      taken.current = false;
      flow.begin();
      readyEffects(mute);
    },
    // taken hold of where it is when the finger first moves, so it never jumps to it
    move: (g) => {
      const it = roller.current;
      if (it?.mode === "hand") it.pull(g);
      else if (it?.free && !taken.current) {
        taken.current = true;
        setBusy(false);
        setRolling(true);
        it.hold(g);
      }
    },
    end: () => {
      setRolling(false);
      roller.current?.drop();
    },
    tap: byItself,
  });

  const wear = (t: Thing) => {
    // told from the end of a movement, when he may have been given something else since it began
    if (given.current.includes(t)) return;
    flow.begin();
    const now = [...given.current, t];
    given.current = now;
    setOn(now);
    if (t === "scarf") playRustle(mute, { ms: 260 });
    else if (t === "coal" || t === "arms") playEnvelope(mute, 0.6);
    else playTink(mute, now.length + 2, "walk", 0.5);
    flow.pct(14 + now.length * 2);
    if (now.length < THINGS.length) return;
    flow.after(flow.reduce ? 0 : 750, () => playJingle(mute, { ms: 900 }));
    flow.after(flow.reduce ? 60 : 1150, () => {
      setDone(true);
      playThunk(mute);
      flow.after(500, () => playSparkle(mute, { ms: 900 }));
    });
  };

  const phase = stood < 3 ? (full ? (stood ? "lift" : "home") : `roll-${stood}`) : done ? "done" : "dress";
  const hint = !shown || preview || flow.letter ? null : phase === "home" ? s.here : phase === "lift" ? s.lift : phase === "dress" ? (on.length === 0 ? s.dress : on.length === 4 ? s.rest : null) : phase === "done" ? null : busy && !rolling ? null : stood === 0 ? (rolling ? s.more[0] : s.roll) : rolling ? null : s.more[stood];
  const next = stood < 3 ? byItself : done ? flow.open : () => wear(THINGS.find((t) => !on.includes(t)) ?? "hat");

  return (
    <GiftShell
      flow={flow}
      data={data}
      id="build-a-snowman"
      phase={phase}
      room="#0b1024"
      songAt="66%" // on the snow, above the first ball
      ink="#FFF6EA"
      rootRef={root}
      next={next}
      dim="rgba(12,14,34,.6)"
      letter={
        <StepNote
          data={data}
          mode={mode}
          flow={flow}
          accent={data.accentColor}
          tone="light"
          limit={190}
          face="hand"
          size="calc(6.1*var(--u))"
          enter={{ initial: { opacity: 0, x: 60, rotate: 3.5 }, animate: { opacity: 1, x: 0, rotate: -0.8 }, exit: { opacity: 0, x: -60, rotate: -4 } }}
          onStep={() => playEnvelope(mute, 0.45)}
          onEvent={onEvent}
          onReact={onReact}
          onMakeOne={onMakeOne}
          card={({ inner, step }) => (step.kind === "photo" ? <Front>{inner}</Front> : <Back label={s.card} name={data.recipientName}>{inner}</Back>)}
          photo={(p) => (
            <figure className="m-0 flex min-h-0 flex-col items-center">
              <img src={p.url} alt={p.alt ?? ""} draggable={false} className="block w-full object-cover" style={{ aspectRatio: p.width && p.height && p.width > p.height ? "3 / 2" : "4 / 5", maxHeight: "52cqh" }} />
              {p.caption ? (
                <figcaption className="px-[calc(2*var(--u))] pt-[calc(3*var(--u))] pb-[calc(1*var(--u))] text-center text-[calc(5.8*var(--u))] leading-[1.1] [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-hand)" }}>
                  {p.caption}
                </figcaption>
              ) : null}
            </figure>
          )}
        />
      }
    >
      <Scene stage={stage} shown={shown} lean={flow.letter ? 1.05 : 1} plates={[{ name: "garden", show: 1 }]}>
        <Tracks ref={track} />
        {/* The sign stands behind him, or its shadow would lie on his belly. */}
        <motion.div className="absolute inset-0" initial={false} animate={done ? { opacity: 1, y: 0 } : { opacity: 0, y: -46 }} transition={{ duration: flow.still || !done ? 0.01 : 0.3, ease: [0.5, 0, 0.8, 0.6] }}>
          <Cut name="sign" />
          <SignWords>{sign}</SignWords>
        </motion.div>
        {[1, 2, 3].map((n) => (
          <Cut key={n} name={`man-${n}`} show={n === stood ? 1 : 0} style={{ transition: n === stood ? "opacity .26s ease" : `opacity 0s linear ${stood === 0 ? 0 : 0.36}s` }} />
        ))}
        {THINGS.map((t) => (
          <Piece key={`${flow.run}-${t}`} thing={t} stage={stage} there={stood === 3} on={on.includes(t)} still={flow.still} order={THINGS.indexOf(t)} cheer={done} label={s.put[t]} onWear={() => wear(t)} onTouch={flow.begin} />
        ))}
        {!preview && (stood < 3 || busy) ? <SnowBall ref={ball} first={roller} seed={seed} label={s.ball} grab={grabBall} held={rolling} idle={stood > 2} /> : null}
        {shown && phase === "roll-0" && !rolling && !busy ? <Cue from={START} to={{ x: Math.min(fit.x1 - 100, START.x + 260), y: START.y - 60 }} still={flow.still} delay={1.2} tint="150,170,240" /> : null}
        {phase === "home" && !rolling && !busy ? <Cue from={{ x: spot.x, y: spot.y - 100 }} to={{ x: SPOT.x, y: SPOT.y - 40 }} still={flow.still} delay={0.3} tint="150,170,240" /> : null}
        {phase === "lift" && !rolling && !busy ? <Cue from={{ x: spot.x, y: spot.y - 90 }} to={BALLS[Math.min(2, stood)]} still={flow.still} delay={0.3} tint="150,170,240" /> : null}
      </Scene>
      <Snow seed={seed % 997} count={38} still={flow.still} />

      <Over stage={stage} at={{ x: 1190, y: 1340 }} className="z-10 -translate-x-1/2">
        {done && !flow.letter && !preview ? (
          <ReadButton onClick={flow.open} still={flow.still} delay={0.9}>
            {s.read}
          </ReadButton>
        ) : null}
      </Over>
      <Hint text={hint} shade="rgba(22,18,42,.62)" at="top" offset={`${Math.max(18, fit.y + 236 * fit.s).toFixed(0)}px`} delay={phase === "roll-0" && !rolling ? 1 : 0.35} />
    </GiftShell>
  );
}

/** One of his things: lying ready, in the hand, or on him. */
function Piece({ thing, stage, there, on, still, order, cheer, label, onWear, onTouch }: { thing: Thing; stage: Stage; there: boolean; on: boolean; still: boolean; order: number; cheer: boolean; label: string; onWear: () => void; onTouch: () => void }) {
  const lie = lies(thing);
  const home = worn(thing);
  const away: P2 = { x: lie.x - home.x, y: lie.y - home.y };
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [up, setUp] = useState(false);
  const big = near(lie.y);
  const scale = useTransform(() => lerp(1, big, clamp(Math.hypot(x.get(), y.get()) / Math.hypot(away.x, away.y), 0, 1)));
  const go = () => {
    if (on) return;
    if (!up) {
      x.set(away.x);
      y.set(away.y);
      setUp(true);
    }
    const t = { duration: still ? 0.01 : 0.3, ease: [0.4, 0, 0.3, 1] as const };
    animate(x, 0, t);
    animate(y, 0, t).then(onWear);
  };
  const grab = useGrab(stage, {
    start: () => {
      onTouch();
      return there && !on;
    },
    move: (g) => {
      if (on) return;
      if (!up) setUp(true);
      x.set(away.x + g.dx);
      y.set(away.y + g.dy);
      if (Math.hypot(x.get(), y.get()) < 60) go();
    },
    end: () => {
      if (on) return;
      if (Math.hypot(x.get(), y.get()) < 270) return go();
      animate(x, away.x, { duration: 0.28 });
      animate(y, away.y, { duration: 0.28 }).then(() => setUp(false));
    },
    tap: go,
  });
  const [l, t, w, h] = (ART.cuts as Record<string, readonly number[]>)[`lie-${thing}`];
  const o = LAID[thing];
  return (
    <>
      {there && !on ? (
        <motion.div className="absolute inset-0" initial={still ? false : { opacity: 0, y: -90 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 + order * 0.13, duration: 0.42, ease: [0.5, 0, 0.7, 1] }}>
          <Cut name={`lie-${thing}`} show={up ? 0 : 1} style={{ transform: `translate(${o.x}px, ${o.y}px)` }} />
        </motion.div>
      ) : null}
      {up && !on ? (
        <motion.div className="pointer-events-none absolute inset-0" style={{ x, y, scale, transformOrigin: `${home.x}px ${home.y}px`, zIndex: 5 }}>
          <Cut name={`free-${thing}`} />
        </motion.div>
      ) : null}
      {on ? (
        <motion.div className="pointer-events-none absolute inset-0" style={{ transformOrigin: `${home.x}px ${home.y}px` }} initial={false} animate={cheer && thing === "hat" && !still ? { y: [0, -52, 0, -22, 0], rotate: [0, -9, 0, 3, 0] } : { y: 0, rotate: 0 }} transition={{ delay: 0.25, duration: 0.95, times: [0, 0.3, 0.6, 0.8, 1], ease: "easeInOut" }}>
          <Cut name={`on-${thing}`} />
        </motion.div>
      ) : null}
      {there && !on ? <button type="button" aria-label={label} className={`absolute z-[6] rounded-[40px] outline-none focus-visible:ring-[7px] focus-visible:ring-[rgba(120,150,240,.75)] ${up ? "cursor-grabbing" : "cursor-grab"}`} style={{ left: l + o.x + w * 0.02, top: t + o.y - 14, width: w * (thing === "hat" ? 0.62 : 0.94), height: Math.max(104, h * 0.92), touchAction: "none" }} {...grab} data-testid={`put-${thing}`} /> : null}
    </>
  );
}

/** The written side of a postcard, with a stamp of the snowman they have just built. */
function Back({ children, label, name }: { children: ReactNode; label: string; name: string }) {
  return (
    <div className="relative flex max-h-full w-[min(84cqw,460px)] flex-col" style={{ background: "linear-gradient(168deg, #fdfaf2, #f1eadb)", color: "#2d2f48", borderRadius: "calc(1.2*var(--u))", boxShadow: "0 calc(3*var(--u)) calc(9*var(--u)) rgba(4,6,24,.55)", padding: "calc(5.5*var(--u)) calc(6.5*var(--u)) calc(7*var(--u))" }}>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: PAPER_GRAIN, mixBlendMode: "multiply", opacity: 0.8 }} />
      <div className="relative mb-[calc(3.6*var(--u))] flex shrink-0 items-start justify-between" style={{ borderBottom: "1px solid rgba(60,62,96,.28)", paddingBottom: "calc(3.6*var(--u))" }}>
        <div className="min-w-0 pt-[calc(1*var(--u))]">
          <p className="m-0 text-[max(10px,calc(2.6*var(--u)))] tracking-[0.34em] uppercase" style={{ color: "rgba(45,47,72,.62)" }}>
            {label}
          </p>
          <p className="m-0 mt-[calc(2.4*var(--u))] max-w-[44cqw] truncate text-[calc(7*var(--u))] leading-none" style={{ fontFamily: "var(--gift-font-hand)", fontWeight: 600 }}>
            {name}
          </p>
        </div>
        <Stamp />
      </div>
      <div className="relative flex min-h-0 flex-col">{children}</div>
    </div>
  );
}

/** The other side: the picture, to the edge of its white border. */
function Front({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-[min(80cqw,430px)]" style={{ background: "#fdfaf3", color: "#2d2f48", borderRadius: "calc(1*var(--u))", padding: "calc(3.4*var(--u))", boxShadow: "0 calc(3*var(--u)) calc(9*var(--u)) rgba(4,6,24,.55)" }}>
      {children}
    </div>
  );
}

const VIEW = { x: 800, y: 290, w: 660, h: 880 };
const PARTS = ["man-3", ...THINGS.map((t) => `on-${t}`)];
function Stamp() {
  const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(2)}%`;
  const box = (x: number, y: number, w: number, h: number) => ({ left: pct(x - VIEW.x, VIEW.w), top: pct(y - VIEW.y, VIEW.h), width: pct(w, VIEW.w), height: pct(h, VIEW.h) });
  return (
    <div className="relative shrink-0" aria-hidden="true">
      <div className="relative" style={{ width: "calc(18*var(--u))", padding: "calc(1.7*var(--u))", background: "#fffefa", boxShadow: "0 0 calc(1.4*var(--u)) rgba(60,40,20,.28)" }}>
        {/* the holes it was torn along: dots of the card's own paper over its edge */}
        <span className="absolute" style={{ inset: "calc(-.85*var(--u))", border: "calc(1.5*var(--u)) dotted #f7f2e6" }} />
        <div className="relative overflow-hidden" style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }}>
          <img src={artUrl(ART, "garden-m")} alt="" className="absolute max-w-none" style={box(ART.middle.x, 0, ART.middle.w, ART.h)} />
          {PARTS.map((p) => {
            const [x, y, w, h] = (ART.cuts as Record<string, readonly number[]>)[p];
            return <img key={p} src={artUrl(ART, p)} alt="" className="absolute max-w-none" style={box(x, y, w, h)} />;
          })}
        </div>
      </div>
      <svg viewBox="0 0 100 60" className="absolute" style={{ width: "calc(24*var(--u))", left: "calc(-13*var(--u))", top: "calc(8*var(--u))", opacity: 0.5 }} fill="none" stroke="#34375c" strokeWidth="1.5">
        {[8, 18, 28, 38, 48].map((y) => (
          <path key={y} d={`M2 ${y} q12 -6 24 0 t24 0 t24 0 t24 0`} />
        ))}
      </svg>
    </div>
  );
}
