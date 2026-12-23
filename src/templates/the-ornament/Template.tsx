"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import type { TemplateProps } from "../types";
import { hashString } from "../_shared/random";
import { PAPER_GRAIN } from "../_shared/cover-kit";
import { playGlow, playRustle, playTing, playTink } from "../_shared/night/sfx";
import { Cue, GiftShell, Hint, Over, ReadButton, StepNote, useFlow } from "../_shared/scene/kit";
import { Cut, placeOf, Scene, useArt, useGrab, useSceneStage, useStage, useTween } from "../_shared/scene/stage";
import { about, multiply, UPRIGHT } from "../_shared/scene/sphere";
import { clamp, easeInOut } from "../_shared/scene/fit";
import { fieldsSchema, type OrnamentFields } from "./schema";
import { ART } from "./art-map";
import { Ball, type BallState } from "./Ball";

const S = {
  en: { lift: "lift it out and hang it on the branch", turn: "turn it around", read: "read the tag", line: "Merry Christmas", and: "&", ball: "Hang the ornament on the tree", spin: "Turn the ornament", tag: "for {name}" },
  es: { lift: "sácala y cuélgala de la rama", turn: "dale la vuelta", read: "leer la etiqueta", line: "Feliz Navidad", and: "y", ball: "Cuelga la bola en el árbol", spin: "Gira la bola", tag: "para {name}" },
};

const HOOK = placeOf(ART, "hook");
const BALL = placeOf(ART, "ball");
const REST = placeOf(ART, "rest");
/** How far below its hook the ball lies in the box, and how much nearer it is there. */
const DEEP = REST.y - BALL.y;
const NEAR = (ART.at.restEdge[0] - REST.x) / (ART.at.ballEdge[0] - BALL.x);
/** Near enough to its hook to catch. */
const CATCH = 150;
const FOCUS = { x: 1200, y: 830, w: 690, h: 1500 };
const BULBS = Object.entries(ART.at).filter(([k]) => k.startsWith("bulb")).map(([, p]) => p as readonly number[]);
const R = ART.at.ballEdge[0] - BALL.x;

type Phase = "box" | "hanging" | "hung" | "seen";

/** The tree's lights catching: twice they nearly do. */
const flicker = (t: number) => (t < 0.1 ? t * 5 : t < 0.2 ? 0.5 - (t - 0.1) * 4 : t < 0.32 ? 0.1 + (t - 0.2) * 5 : t < 0.4 ? 0.7 - (t - 0.32) * 4 : 0.38 + 0.62 * easeInOut((t - 0.4) / 0.6));

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<OrnamentFields>) {
  const s = S[data.locale] ?? S.en;
  const fields = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    return parsed.success ? parsed.data : fieldsSchema.parse({});
  }, [data.fields]);
  const line = fields.line.trim() || s.line;
  const names = `${data.recipientName} ${s.and} ${data.senderName}`;
  const seed = hashString(`${data.recipientName}|${data.senderName}`);

  const root = useRef<HTMLDivElement>(null);
  const stage = useStage(root, ART, FOCUS);
  const shown = useArt(ART, stage.phone, ["dark", "box-dark", "body-dark", "gloss-dark", "cap-dark"]);

  const y = useMotionValue(mode === "preview" ? 0 : DEEP);
  const x = useMotionValue(0);
  const scale = useMotionValue(mode === "preview" ? 1 : NEAR);
  const sway = useMotionValue(0);
  const ball = useRef<BallState>({ turn: UPRIGHT, lit: mode === "preview" ? 1 : 0 });
  const redraw = useRef<(() => void) | null>(null);
  const spin = useRef({ yaw: 0, pitch: 0, v: 0, lo: 0, hi: 0, held: false, angle: 0, av: 0, last: 0 });
  const raf = useRef<number | null>(null);
  const lights = useTween();

  const [phase, setPhase] = useState<Phase>(mode === "preview" ? "seen" : "box");
  const [lit, setLitState] = useState(mode === "preview" ? 1 : 0);
  const [holding, setHolding] = useState(false);

  const stopLoop = () => {
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    raf.current = null;
  };
  const flow = useFlow(data, mode, onEvent, () => {
    stopLoop();
    lights.stop();
    spin.current = { yaw: 0, pitch: 0, v: 0, lo: 0, hi: 0, held: false, angle: 0, av: 0, last: 0 };
    ball.current = { turn: UPRIGHT, lit: 0 };
    y.set(DEEP);
    x.set(0);
    scale.set(NEAR);
    sway.set(0);
    setLitState(0);
    setHolding(false);
    setPhase("box");
    redraw.current?.();
  });
  useEffect(() => stopLoop, []);
  const mute = flow.audio.muted;

  const show = () => {
    const q = spin.current;
    ball.current.turn = multiply(about(1, 0, 0, q.pitch), about(0, 1, 0, q.yaw));
    redraw.current?.();
  };
  /** The ball's own movement: it runs on after a push, and swings from its hook until it has stopped. */
  const loop = () => {
    if (raf.current !== null) return;
    spin.current.last = performance.now();
    const tick = (now: number) => {
      const q = spin.current;
      const dt = Math.min(0.04, (now - q.last) / 1000);
      q.last = now;
      if (!q.held) {
        q.yaw += q.v * dt;
        q.v *= Math.exp(-1.5 * dt);
        q.pitch *= Math.exp(-5 * dt);
      }
      q.av += (-30 * q.angle - 1.5 * q.av) * dt;
      q.angle += q.av * dt;
      sway.set(q.angle);
      show();
      const quiet = !q.held && Math.abs(q.v) < 0.02 && Math.abs(q.pitch) < 0.002 && Math.abs(q.angle) < 0.05 && Math.abs(q.av) < 0.05;
      raf.current = quiet ? null : requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const push = (deg: number) => {
    if (flow.reduce) return;
    spin.current.av += deg;
    loop();
  };

  const hang = () => {
    if (phase !== "box") return;
    flow.begin();
    setHolding(false);
    setPhase("hanging");
    const slow = flow.reduce ? 0.01 : 1;
    const t = (0.28 + Math.min(1, Math.abs(y.get()) / DEEP) * 0.75) * slow;
    const ease = [0.35, 0, 0.25, 1] as const;
    animate(x, 0, { duration: t, ease });
    animate(scale, 1, { duration: t, ease });
    animate(y, 0, { duration: t, ease }).then(() => {
      playTing(mute, 3, 0.6);
      push(26);
      flow.pct(12);
      flow.after(flow.reduce ? 0 : 420, () => {
        playGlow(mute, { ms: 1200 });
        const set = (v: number) => {
          ball.current.lit = v;
          setLitState(v);
          redraw.current?.();
        };
        if (flow.reduce) set(1);
        else lights.run(1500, (k) => set(clamp(flicker(k), 0, 1)));
        flow.after(flow.reduce ? 0 : 1100, () => setPhase("hung"));
      });
    });
  };
  const drop = () => {
    const t = flow.reduce ? 0.01 : 0.42;
    animate(x, 0, { duration: t, ease: "easeIn" });
    animate(y, DEEP, { duration: t, ease: "easeIn" }).then(() => playRustle(mute, { ms: 220 }));
    animate(scale, NEAR, { duration: t });
  };
  const lift = useGrab(stage, {
    start: () => {
      if (phase !== "box") return false;
      flow.begin();
    },
    move: (g) => {
      if (!holding) {
        setHolding(true);
        playRustle(mute, { ms: 320 });
      }
      const ny = clamp(DEEP + g.dy, -60, DEEP);
      y.set(ny);
      x.set(clamp(g.dx, -420, 420) * clamp((DEEP - ny) / 260, 0, 1));
      scale.set(1 + (NEAR - 1) * clamp(ny / DEEP, 0, 1));
      sway.set(clamp(g.vx / 260, -9, 9) * 0.5 + sway.get() * 0.5);
      if (Math.hypot(x.get(), ny) < 46) hang();
    },
    end: () => {
      setHolding(false);
      sway.set(0);
      if (phase !== "box") return;
      if (Math.hypot(x.get(), y.get()) < CATCH) hang();
      else drop();
    },
    tap: hang,
  });

  const looked = () => {
    const q = spin.current;
    q.lo = Math.min(q.lo, q.yaw);
    q.hi = Math.max(q.hi, q.yaw);
    if (phase === "hung" && q.hi - q.lo > Math.PI * 0.95) {
      setPhase("seen");
      flow.pct(24);
    }
  };
  const turnIt = useGrab(stage, {
    start: () => {
      if (phase !== "hung" && phase !== "seen") return false;
      spin.current.held = true;
      spin.current.v = 0;
    },
    move: (g) => {
      const q = spin.current;
      q.yaw += g.sx / R;
      q.pitch = clamp(q.pitch + g.sy / R, -0.42, 0.42);
      q.held = true;
      loop();
      looked();
    },
    end: (g) => {
      const q = spin.current;
      q.held = false;
      q.v = clamp(g.vx / R, -7, 7);
      if (!flow.reduce) q.av += clamp(g.vx / 120, -14, 14);
      // what it will still run on by itself is looked at too
      q.lo = Math.min(q.lo, q.yaw + Math.min(0, q.v / 1.5));
      q.hi = Math.max(q.hi, q.yaw + Math.max(0, q.v / 1.5));
      loop();
      looked();
    },
    tap: () => {
      const q = spin.current;
      q.held = false;
      playTink(mute, 4, "walk", 0.2);
      if (flow.reduce) {
        q.yaw += Math.PI / 2;
        show();
      } else {
        q.v = 1.5 * (Math.PI / 2) + q.v;
        loop();
      }
      q.hi = Math.max(q.hi, q.yaw + (flow.reduce ? 0 : q.v / 1.5));
      looked();
    },
  });
  // a finger that goes down and up again without moving lets go of it as well
  const release = { onPointerUp: (e: React.PointerEvent) => (turnIt.onPointerUp(e), void (spin.current.held = false)), onPointerCancel: (e: React.PointerEvent) => (turnIt.onPointerCancel(e), void (spin.current.held = false)) };

  const hint = phase === "box" ? s.lift : phase === "hung" ? s.turn : null;
  // Not its foot: that is inside the box, and the box's front is where a demo's song button lies.
  const hit: CSSProperties = { left: BALL.x - R - 14, top: BALL.y - R - 90, width: 2 * R + 28, height: 1.3 * R + 90, touchAction: "none" };
  const ring = "absolute rounded-full outline-none focus-visible:ring-[8px] focus-visible:ring-[rgba(255,226,160,.8)]";

  return (
    <GiftShell
      flow={flow}
      data={data}
      id="the-ornament"
      phase={phase}
      room="#07080a"
      songAt="calc(100% - 42px)" // on the front of the box
      ink="#FFF3DC"
      rootRef={root}
      next={phase === "box" ? hang : phase === "seen" ? flow.open : null}
      dim="rgba(5,5,7,.6)"
      letter={
        <StepNote
          data={data}
          mode={mode}
          flow={flow}
          accent={data.accentColor}
          tone="light"
          limit={210}
          size="calc(4.5*var(--u))"
          enter={{ initial: { opacity: 0, rotate: -7, y: -30 }, animate: { opacity: 1, rotate: 0, y: 0 }, exit: { opacity: 0, rotate: 6, y: -20 } }}
          onStep={() => playRustle(mute, { ms: 180 })}
          onEvent={onEvent}
          onReact={onReact}
          onMakeOne={onMakeOne}
          card={({ inner, step }) => <Tag wide={step.kind === "end" || step.kind === "surprise"}>{inner}</Tag>}
          photo={(p) => (
            <figure className="m-0 flex min-h-0 flex-col items-center">
              <img src={p.url} alt={p.alt ?? ""} draggable={false} className="block max-h-[min(50cqh,120cqw)] w-full rounded-[calc(1*var(--u))] object-cover" style={{ aspectRatio: p.width && p.height && p.width > p.height ? "4 / 3" : "4 / 5", boxShadow: "0 0 0 calc(.7*var(--u)) #fffdf6, 0 calc(1*var(--u)) calc(3*var(--u)) rgba(60,30,10,.35)" }} />
              {p.caption ? (
                <figcaption className="mt-[calc(3*var(--u))] text-center text-[calc(5*var(--u))] leading-[1.15] [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-hand)", color: "#4a3020" }}>
                  {p.caption}
                </figcaption>
              ) : null}
            </figure>
          )}
        />
      }
    >
      <Scene
        stage={stage}
        shown={shown}
        lean={flow.letter ? 1.05 : 1}
        plates={[
          { name: "dark", show: 1 },
          { name: "lit", show: lit, fade: 0 },
        ]}
      >
        {lit > 0.9 ? <Twinkles still={flow.still} /> : null}
        <motion.div className="absolute inset-0" style={{ x, y, rotate: sway, scale, transformOrigin: `${HOOK.x}px ${HOOK.y}px` }}>
          <Cut name="cap-dark" />
          <Cut name="cap-lit" show={lit} />
          <Ball state={ball} drawRef={redraw} fields={fields} line={line} names={names} photos={data.photos} seed={seed} />
          {phase === "box" ? <button type="button" aria-label={s.ball} className={`${ring} ${holding ? "cursor-grabbing" : "cursor-grab"}`} style={hit} {...lift} data-testid="ornament-lift" /> : null}
          {phase === "hung" || phase === "seen" ? <button type="button" aria-label={s.spin} className={`${ring} cursor-grab active:cursor-grabbing`} style={hit} {...turnIt} {...release} data-testid="ornament-turn" /> : null}
        </motion.div>
        <Cut name="box-dark" />
        <Cut name="box-lit" show={lit} />
        {shown && phase === "box" && !holding ? <Cue from={{ x: REST.x, y: REST.y - 120 }} to={{ x: BALL.x, y: BALL.y }} still={flow.still} /> : null}
        {phase === "hung" ? <Cue from={{ x: BALL.x + 150, y: BALL.y + 60 }} to={{ x: BALL.x - 150, y: BALL.y + 60 }} still={flow.still} /> : null}
      </Scene>

      {/* Between the ball and its box, whatever the screen. */}
      <Over stage={stage} at={{ x: 1200, y: 1092 }} className="z-10 w-[min(88cqw,560px)] -translate-x-1/2 -translate-y-1/2">
        {phase === "seen" && !flow.letter ? (
          <div className="flex justify-center">
            <ReadButton onClick={flow.open} still={flow.still} delay={0.2}>
              {s.read}
            </ReadButton>
          </div>
        ) : null}
      </Over>
      <Hint text={shown ? hint : null} at={phase === "box" ? "top" : "bottom"} offset={phase === "box" ? `calc(${Math.max(0, stage.fit.y + 150 * stage.fit.s).toFixed(0)}px)` : `calc(100cqh - ${(stage.fit.y + 1130 * stage.fit.s).toFixed(0)}px)`} />
    </GiftShell>
  );
}

/** The tree's bulbs breathing: a soft light over each one, out of step with the rest. */
function Twinkles({ still }: { still: boolean }) {
  const { fit } = useSceneStage();
  const seen = BULBS.filter(([bx, by]) => bx > fit.x0 - 60 && bx < fit.x1 + 60 && by > -40);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <style>{`.orn-tw{animation:orn-tw var(--d) ease-in-out var(--o) infinite alternate}@keyframes orn-tw{from{opacity:.05}to{opacity:.62}}@media (prefers-reduced-motion: reduce){.orn-tw{animation:none;opacity:.3}}`}</style>
      {seen.map(([bx, by], i) => (
        <span key={i} className={still ? undefined : "orn-tw"} style={{ position: "absolute", left: bx - 95, top: by - 95, width: 190, height: 190, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,214,140,.8), rgba(255,186,96,.26) 34%, transparent 68%)", mixBlendMode: "screen", opacity: 0.3, "--d": `${(2.4 + ((i * 7) % 5) * 0.55).toFixed(2)}s`, "--o": `${(-(i * 1.37) % 6).toFixed(2)}s` } as CSSProperties} />
      ))}
    </div>
  );
}

/** A gift tag on a string: cream card, its top corners cut, a brass eyelet. As tall as what is on it. */
function Tag({ children, wide }: { children: ReactNode; wide?: boolean }) {
  const cut = "calc(12*var(--u))";
  return (
    <div className="relative flex max-h-full w-[min(86cqw,430px)] flex-col" style={{ filter: "drop-shadow(0 calc(3*var(--u)) calc(4*var(--u)) rgba(0,0,0,.5))" }}>
      <svg aria-hidden="true" viewBox="0 0 100 60" className="absolute bottom-full left-1/2 mb-[calc(-8.6*var(--u))] w-[calc(30*var(--u))] -translate-x-1/2 overflow-visible" fill="none">
        <path d="M50 52C40 30 43 2 47 -400M50 52C60 28 56 0 51 -400" stroke="#7d1420" strokeWidth="2.6" />
        <path d="M50 52C40 30 43 2 47 -400M50 52C60 28 56 0 51 -400" stroke="#d2404c" strokeWidth="1" strokeDasharray="2.2 2.2" />
      </svg>
      <div
        className="flex min-h-0 flex-col"
        style={{ background: "linear-gradient(170deg, #fdf5e3, #f3e4c6)", clipPath: `polygon(${cut} 0, calc(100% - ${cut}) 0, 100% ${cut}, 100% 100%, 0 100%, 0 ${cut})`, borderRadius: "calc(1.6*var(--u))", color: "#3b2418", padding: wide ? "calc(17*var(--u)) calc(5*var(--u)) calc(5*var(--u))" : "calc(16*var(--u)) calc(7.5*var(--u)) calc(8*var(--u))" }}
      >
        <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: PAPER_GRAIN, mixBlendMode: "multiply", opacity: 0.75 }} />
        <span aria-hidden="true" className="absolute top-[calc(4.4*var(--u))] left-1/2 size-[calc(7*var(--u))] -translate-x-1/2 rounded-full" style={{ background: "radial-gradient(circle, #17100c 0 38%, transparent 40%), conic-gradient(from 40deg, #f6dd9c, #b27d2c, #fbeab8, #a26d22, #f6dd9c)", boxShadow: "0 1px 2px rgba(0,0,0,.4)" }} />
        <div className="relative flex min-h-0 flex-col">{children}</div>
      </div>
    </div>
  );
}
