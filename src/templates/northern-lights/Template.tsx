"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import type { TemplateProps } from "../types";
import { giftString } from "../_shared/i18n";
import { hashString, mulberry32 } from "../_shared/random";
import { playGlow, playSparkle, playTink } from "../_shared/night/sfx";
import { Cue, GiftShell, Hint, Over, ReadButton, StepNote, Title, useFlow } from "../_shared/scene/kit";
import { Cut, Plate, Scene, useArt, useGrab, useStage, useTween, type P2 } from "../_shared/scene/stage";
import { clamp } from "../_shared/scene/fit";
import { fieldsSchema, type LightsFields } from "./schema";
import { ART } from "./art-map";
import { apart, FULL, fullSky, MOST, rayAt, rays, sweep, type Ray } from "./curtains";
import { Beyond, Lights, Night, Smoke } from "./Sky";

const S = {
  en: { draw: "draw across the sky", more: "keep going", line: "I would go anywhere with you", read: "read the letter", sky: "Paint the northern lights across the sky" },
  es: { draw: "pasa el dedo por el cielo", more: "sigue", line: "contigo, a cualquier parte", read: "leer la carta", sky: "Pinta las auroras boreales en el cielo" },
};

const FOCUS = { x: 1200, y: 842, w: 640, h: 1290 };
/** How low a ray's foot may be: the mountains are there. */
const LOW = 800;
const HUE = { green: undefined, rose: "hue-rotate(178deg) saturate(.8)", blue: "hue-rotate(48deg)" } as const;

type Phase = "dark" | "drawing" | "lit";

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<LightsFields>) {
  const s = S[data.locale] ?? S.en;
  const fields = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    return parsed.success ? parsed.data : fieldsSchema.parse({});
  }, [data.fields]);
  const seed = hashString(`${data.recipientName}|${data.senderName}`);

  const root = useRef<HTMLDivElement>(null);
  const stage = useStage(root, ART, FOCUS);
  const shown = useArt(ART, stage.phone, ["land", "lake", "two"]);
  const { fit } = stage;
  /** The part of the sky that shows. */
  const wide = { x0: Math.max(0, fit.x0), x1: Math.min(ART.w, fit.x1) };
  const span = wide.x1 - wide.x0;

  const still = mode === "preview";
  /** The editor's still picture: three sweeps over whatever part of the sky shows there, as far apart as a finger leaves them. */
  const stillRays = useMemo(() => (still ? fullSky(wide.x0, wide.x1, seed) : undefined), [still, wide.x0, wide.x1, seed]);
  const sky = useRef<Ray[]>([]);
  const gone = useRef({ length: 0, notes: 0, sweeps: 0 });
  const chance = useRef<(() => number) | null>(null);
  const [phase, setPhase] = useState<Phase>(still ? "lit" : "dark");
  const [level, setLevel] = useState(still ? 1 : 0);
  const auto = useTween();

  const flow = useFlow(data, mode, onEvent, () => {
    auto.stop();
    sky.current = [];
    gone.current = { length: 0, notes: 0, sweeps: 0 };
    setLevel(0);
    setPhase("dark");
  });
  const mute = flow.audio.muted;
  const lit = useRef(false);
  useEffect(() => {
    lit.current = phase === "lit";
  });

  /** The light follows from one place in the sky to the next. */
  const draw = (from: P2, to: P2) => {
    const rnd = (chance.current ??= mulberry32(seed));
    const add = rays(from, to, apart(span), performance.now(), rnd);
    if (!add.length) return false;
    sky.current = [...sky.current, ...add].slice(-MOST);
    const g = gone.current;
    g.length += Math.hypot(to.x - from.x, to.y - from.y) / span;
    const step = Math.floor(g.length / 0.24);
    if (step > g.notes) {
      g.notes = step;
      if (!lit.current) {
        playTink(mute, step, "rise", 0.24);
        setLevel(clamp(g.length / FULL, 0, 1));
      }
      if (phase === "dark") setPhase("drawing");
      flow.pct(Math.min(20, 3 + step * 1.6));
    }
    if (g.length >= FULL && !lit.current) {
      lit.current = true;
      setLevel(1);
      setPhase("lit");
      playGlow(mute, { ms: 1600 });
      flow.after(flow.reduce ? 0 : 900, () => playSparkle(mute, { ms: 1100 }));
    }
    return true;
  };
  /** A whole sweep of it, for a tap or a key. */
  const across = () => {
    flow.begin();
    // It was a tap: the light the finger put down goes, or three taps in one place would burn a spot there.
    const spot = dot.current;
    sky.current = sky.current.filter((r) => r !== spot);
    const path = sweep(gone.current.sweeps++, wide.x0, wide.x1);
    playGlow(mute, { ms: 900 });
    let i = 0;
    auto.run(flow.reduce ? 1 : 900, (t) => {
      const to = Math.round(t * (path.length - 1));
      while (i < to) {
        draw(path[i], path[i + 1]);
        i++;
      }
    });
  };
  const pen = useRef<P2 | null>(null);
  const dot = useRef<Ray | null>(null);
  const inSky = (x: number, y: number): P2 => ({ x: clamp(x, wide.x0 - 20, wide.x1 + 20), y: clamp(y, 90, LOW) });
  const grab = useGrab(stage, {
    start: (g) => {
      flow.begin();
      pen.current = inSky(g.x, g.y);
      const rnd = (chance.current ??= mulberry32(seed));
      dot.current = rayAt(pen.current.x, pen.current.y, performance.now(), rnd);
      sky.current = [...sky.current, dot.current].slice(-MOST);
      if (!lit.current) playGlow(mute, { ms: 700 });
    },
    move: (g) => {
      const to = inSky(g.x, g.y);
      if (pen.current && !draw(pen.current, to)) return;
      pen.current = to;
    },
    end: () => (pen.current = null),
    tap: across,
  });

  const words = fields.line.trim() || s.line;
  const glow = level * level * (3 - 2 * level);

  return (
    <GiftShell
      flow={flow}
      data={data}
      id="northern-lights"
      phase={phase}
      room="#040816"
      songAt="calc(100% - max(26px, 9*var(--u)) - 56px)" // on the ice, between the two and the line under them
      ink="#EEF6FF"
      rootRef={root}
      next={phase === "lit" ? flow.open : across}
      dim="linear-gradient(rgba(3,7,20,.58), rgba(3,7,20,.7) 55%, rgba(3,7,20,.5))"
      letter={
        <StepNote
          data={data}
          mode={mode}
          flow={flow}
          accent="#9ff5c8"
          tone="dark"
          limit={230}
          size="calc(5.3*var(--u))"
          ink="#EEF6FF"
          enter={{ initial: { opacity: 0, y: 16, filter: "blur(8px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)" }, exit: { opacity: 0, filter: "blur(6px)" } }}
          onStep={() => playTink(mute, 3, "walk", 0.3)}
          onEvent={onEvent}
          onReact={onReact}
          onMakeOne={onMakeOne}
          card={({ inner }) => <Among>{inner}</Among>}
          photo={(p) => (
            <figure className="m-0 flex flex-col items-center">
              <img src={p.url} alt={p.alt ?? ""} draggable={false} className="block w-[min(74cqw,390px)] rounded-[calc(2.4*var(--u))] object-cover" style={{ aspectRatio: p.width && p.height && p.width > p.height ? "4 / 3" : "4 / 5", maxHeight: "54cqh", boxShadow: "0 0 0 1px rgba(226,240,255,.5), 0 0 calc(12*var(--u)) rgba(140,255,205,.28)" }} />
              {p.caption ? <figcaption className="mt-[calc(5*var(--u))] max-w-[74cqw] text-center text-[calc(4.4*var(--u))] leading-[1.35] italic [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-display)" }}>{p.caption}</figcaption> : null}
            </figure>
          )}
        />
      }
    >
      <Beyond fit={fit} />
      <Scene stage={stage} shown={shown} lean={flow.letter ? 1.06 : 1} plates={[]}>
        <Night seed={seed} level={glow} still={flow.still} />
        <Lights raysRef={sky} fixed={stillRays} colour={fields.lights} still={flow.still && mode === "preview"} />
        <Cut name="lake" />
        <Cut name="land" style={{ zIndex: 3 }} />
        <Smoke still={flow.still} />
        <Plate name="glow" show={glow * 0.95} fade={1.1} blend="screen" style={{ zIndex: 4, filter: HUE[fields.lights] }} />
        <Cut name="two" style={{ zIndex: 5 }} />
        <Cut name="glow-two" show={glow * 0.9} fade={1.1} style={{ zIndex: 6, mixBlendMode: "screen", filter: HUE[fields.lights] }} />
        {shown && phase === "dark" ? <Cue from={{ x: 1200 - Math.min(300, span * 0.34), y: 470 }} to={{ x: 1200 + Math.min(300, span * 0.34), y: 420 }} still={flow.still} size={92} tint="190,255,220" /> : null}
      </Scene>
      {/* The whole sky takes the finger, to both edges of the window: over the scene and not in it, since the soft sides of the picture let a touch through. */}
      <button type="button" aria-label={s.sky} className="absolute inset-x-0 top-0 cursor-crosshair outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-inset" style={{ height: Math.max(0, fit.y + 1000 * fit.s), touchAction: "none" }} {...grab} data-testid="sky" />

      <Over stage={stage} at={{ x: 1200, y: 372 }} className="pointer-events-none z-10 flex w-[min(90cqw,620px)] -translate-x-1/2 -translate-y-1/2 justify-center">
        {phase === "lit" && !flow.letter ? <motion.span aria-hidden="true" className="absolute inset-x-0 inset-y-[-90%] -z-10" style={{ background: "radial-gradient(closest-side, rgba(2,14,28,.62), rgba(2,14,28,.34) 55%, transparent)" }} initial={{ opacity: flow.still ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 1.2 }} /> : null}
        {phase === "lit" && !flow.letter ? <Title key={flow.run} eyebrow={giftString(data.locale, "coverFor", { name: data.recipientName })} line={words} still={flow.still} delay={0.5} color="#F4FFF8" soft="rgba(222,250,236,.86)" testid="sky-line" /> : null}
      </Over>
      <Over stage={stage} at={{ x: 1200, y: 690 }} className="z-10 -translate-x-1/2 -translate-y-1/2">
        {phase === "lit" && !flow.letter ? (
          <ReadButton onClick={flow.open} still={flow.still} delay={2.2}>
            {s.read}
          </ReadButton>
        ) : null}
      </Over>
      <Hint text={!shown || phase === "lit" ? null : phase === "dark" ? s.draw : level < 0.7 ? s.more : null} at="bottom" delay={phase === "dark" ? 0.8 : 1.6} />
    </GiftShell>
  );
}

/** The letter has no paper: it is written on the night, and the lights are behind it. */
function Among({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex max-h-full w-[min(80cqw,470px)] flex-col">
      <motion.span aria-hidden="true" className="pointer-events-none absolute inset-[-24%_-30%]" style={{ background: "radial-gradient(closest-side, rgba(3,8,22,.62), rgba(3,8,22,.42) 55%, transparent)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} />
      <div className="relative flex min-h-0 flex-col" style={{ color: "#F2F8FF", textShadow: "0 1px 10px rgba(2,6,18,.75)" }}>
        {children}
      </div>
    </div>
  );
}
