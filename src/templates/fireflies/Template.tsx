"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import type { GiftPhoto } from "@/lib/gift/schema";
import type { TemplateProps } from "../types";
import { giftString } from "../_shared/i18n";
import { PAPER_GRAIN } from "../_shared/cover-kit";
import { hashString } from "../_shared/random";
import { playGlow, playRustle, playSparkle, playTing, playTink, playWhoosh } from "../_shared/night/sfx";
import { Cue, GiftShell, Hint, Over, ReadButton, StepNote, Title, useFlow } from "../_shared/scene/kit";
import { Cut, placeOf, Plate, Scene, useArt, useGrab, useStage, type Grab, type Stage } from "../_shared/scene/stage";
import { clamp } from "../_shared/scene/fit";
import { fieldsSchema, type FireflyFields } from "./schema";
import { HAUNTS, MOUTH, RISE, SKY, write, type Written } from "./swarm";
import { Flies, newSwarm, type Swarm } from "./Flies";
import { ART } from "./art-map";

const S = {
  en: {
    lid: "take off the lid",
    catch: "catch one, put it in the jar",
    last: "one more",
    free: "now let them go",
    read: "read the letter",
    aLid: "Take the lid off the jar",
    aCatch: (n: number) => `Catch firefly ${n}`,
    aFree: "Let the fireflies go",
    ours: ["the first time you laughed at my joke", "how you wait for me without saying so", "your cold feet, every single winter", "the way home, when it is with you", "everything you think I did not notice", "now, while you are reading this"],
  },
  es: {
    lid: "quita la tapa",
    catch: "atrapa una y métela en el tarro",
    last: "una más",
    free: "ahora suéltalas",
    read: "leer la carta",
    aLid: "Quita la tapa del tarro",
    aCatch: (n: number) => `Atrapa la luciérnaga ${n}`,
    aFree: "Suelta las luciérnagas",
    ours: ["la primera vez que te reíste de un chiste mío", "que me esperas sin decirlo", "tus pies fríos, todos los inviernos", "el camino a casa, cuando es contigo", "todo lo que crees que no vi", "ahora mismo, mientras lees esto"],
  },
};

const FOCUS = { x: 1200, y: 775, w: 738, h: 1450 };
const LID = placeOf(ART, "lidon");
const LAID = placeOf(ART, "lidoff");
const SIX = [0, 1, 2, 3, 4, 5] as const;
const clock = () => performance.now();

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<FireflyFields>) {
  const s = S[data.locale] ?? S.en;
  const lines = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    const own = parsed.success ? parsed.data.lines : [];
    return s.ours.map((o, i) => own[i]?.trim() || o);
  }, [data.fields, s.ours]);

  const root = useRef<HTMLDivElement>(null);
  const stage = useStage(root, ART, FOCUS);
  const shown = useArt(ART, stage.phone, ["dusk", "jar", "lid-on", "grass"]);

  const preview = mode === "preview";
  const [open, setOpen] = useState(preview);
  const [caught, setCaught] = useState<readonly number[]>(preview ? SIX : []);
  const [line, setLine] = useState<number | null>(null);
  const [free, setFree] = useState(preview);
  const [written, setWritten] = useState(preview);
  const [touched, setTouched] = useState(false);
  const swarm = useRef<Swarm>(newSwarm(preview, preview ? 0 : null));
  const holds = useRef<(HTMLElement | null)[]>([]);
  const lidX = useMotionValue(0);
  const lidY = useMotionValue(0);
  const lidGone = useMotionValue(preview ? 1 : 0);
  const off = useRef(false);

  // their name, as lights: worked out once the letters it is written in are there
  const [name, setName] = useState<Written | null>(null);
  const who = data.recipientName;
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let alive = true;
    const family = getComputedStyle(el).getPropertyValue("--gift-font-hand").trim() || "cursive";
    const done = () => {
      if (alive) setName(write(who, family, hashString(who)));
    };
    document.fonts.load(`600 120px ${family}`, who).then(done, done);
    return () => {
      alive = false;
    };
  }, [who, data.fontPairing]);

  const flow = useFlow(data, mode, onEvent, () => {
    swarm.current = newSwarm(false, null);
    off.current = false;
    [lidX, lidY, lidGone].forEach((v) => v.set(0));
    setOpen(false);
    setCaught([]);
    setLine(null);
    setFree(false);
    setWritten(false);
    setTouched(false);
  });
  const mute = flow.audio.muted;
  const n = caught.length;

  const takeLid = () => {
    if (off.current) return;
    off.current = true;
    flow.begin();
    playTing(mute, 0, 0.45);
    flow.pct(4);
    if (flow.reduce) {
      lidGone.set(1);
      setOpen(true);
      return;
    }
    const to = { x: LAID.x - LID.x, y: LAID.y - LID.y };
    animate(lidX, [lidX.get(), 150, to.x], { duration: 0.75, times: [0, 0.45, 1], ease: "easeInOut" });
    animate(lidY, [lidY.get(), -120, to.y], { duration: 0.75, times: [0, 0.4, 1], ease: ["easeOut", "easeIn"] });
    animate(lidGone, 1, { duration: 0.16, delay: 0.6 }).then(() => setOpen(true));
  };
  const lidGrab = useGrab(stage, {
    start: () => {
      if (off.current) return false;
      flow.begin();
    },
    move: (g) => {
      if (off.current) return;
      lidX.set(clamp(g.dx, -160, 200));
      lidY.set(clamp(g.dy, -200, 0));
      if (g.dy < -95 || Math.abs(g.dx) > 170) takeLid();
    },
    end: () => {
      if (off.current) return;
      animate(lidX, 0, { duration: 0.25 });
      animate(lidY, 0, { duration: 0.25, ease: "easeIn" });
    },
    tap: takeLid,
  });

  const into = (i: number) => {
    const b = swarm.current.bugs[i];
    if (!open || b.mode === "going" || b.mode === "jar") return;
    flow.begin();
    setTouched(true);
    Object.assign(b, { mode: "going", fx: b.x, fy: b.y, t0: clock() });
    setLine(i);
    playTink(mute, i, "rise", 0.55);
    flow.after(flow.reduce ? 0 : 880, () => {
      setCaught((l) => (l.includes(i) ? l : [...l, i]));
      flow.pct(4 + (swarm.current.bugs.filter((q) => q.mode === "jar" || q.mode === "going").length) * 3);
    });
  };
  const carry = (i: number, g: Grab) => {
    const b = swarm.current.bugs[i];
    if (b.mode === "going" || b.mode === "jar") return;
    if (b.mode === "free") setTouched(true);
    Object.assign(b, { mode: "held", hx: g.x, hy: g.y });
    if (Math.hypot(g.x - MOUTH.x, g.y - MOUTH.y) < 78) into(i);
  };
  const drop = (i: number, g: Grab) => {
    const b = swarm.current.bugs[i];
    if (b.mode !== "held") return;
    if (Math.abs(g.x - MOUTH.x) < 210 && g.y > MOUTH.y - 230 && g.y < MOUTH.y + 420) into(i);
    else b.mode = "free";
  };
  const letGo = () => {
    if (free || n < 6) return;
    flow.begin();
    swarm.current.off = clock();
    setFree(true);
    setLine(null);
    playWhoosh(mute, { ms: 1500 });
    flow.after(flow.reduce ? 0 : 500, () => playSparkle(mute, { ms: 2200 }));
    flow.after(flow.reduce ? 0 : 1900, () => playGlow(mute, { ms: 1900 }));
    flow.pct(26);
    flow.after(flow.reduce ? 200 : (RISE.each + RISE.spread) * 1000 + 200, () => setWritten(true));
  };
  const jarGrab = useGrab(stage, {
    start: () => n === 6 && !free,
    move: (g) => {
      if (g.dy < -60) letGo();
    },
    tap: letGo,
  });
  const readIt = () => {
    playRustle(mute, { ms: 420 });
    flow.open();
  };

  const phase = written ? "written" : free ? "rising" : n === 6 ? "full" : open ? "catch" : "lid";
  const hint = !shown || preview || flow.letter ? null : phase === "lid" ? s.lid : phase === "catch" ? (n === 0 ? s.catch : n === 5 ? s.last : null) : phase === "full" ? s.free : null;
  const next = phase === "lid" ? takeLid : phase === "catch" ? () => into(SIX.find((i) => swarm.current.bugs[i].mode === "free") ?? 0) : phase === "full" ? letGo : phase === "written" ? readIt : null;
  const lidTurn = useTransform(lidX, (v) => v / 13);
  const lidShow = useTransform(lidGone, (v) => 1 - v);

  return (
    <GiftShell
      flow={flow}
      data={data}
      id="fireflies"
      phase={phase}
      room="#070a12"
      songAt="22%" // in the sky
      ink="#FFF6DC"
      rootRef={root}
      next={next}
      dim="linear-gradient(to top, rgba(26,20,6,.5), rgba(6,8,16,.62) 55%)"
      letter={
        <StepNote
          data={data}
          mode={mode}
          flow={flow}
          accent={data.accentColor}
          tone="light"
          limit={220}
          size="calc(4.9*var(--u))"
          enter={{ initial: { opacity: 0, rotate: -7, y: -18 }, animate: { opacity: 1, rotate: 0, y: 0 }, exit: { opacity: 0, rotate: 5, y: -10 } }}
          onStep={() => playRustle(mute, { ms: 220 })}
          onEvent={onEvent}
          onReact={onReact}
          onMakeOne={onMakeOne}
          card={({ inner }) => <Tag>{inner}</Tag>}
          photo={(p) => <Figure photo={p} />}
        />
      }
    >
      <Scene stage={stage} shown={shown} lean={flow.letter ? 1.05 : 1} plates={[{ name: "dusk", show: 1 }]}>
        <Cut name="jar" />
        <Cut name="lid-off" show={open ? 1 : 0} fade={0.2} />
        <motion.div className="pointer-events-none absolute inset-0" style={{ x: lidX, y: lidY, rotate: lidTurn, opacity: lidShow, transformOrigin: `${LID.x}px ${LID.y}px` }}>
          <Cut name="lid-on" />
        </motion.div>
        <Plate name="glow" blend="screen" show={free ? 0.34 : n / 6} fade={free ? 2.4 : 0.8} />
        <div aria-hidden="true" className="pointer-events-none absolute" style={{ left: SKY.x - 700, top: SKY.y - 420, width: 1400, height: 840, background: "radial-gradient(closest-side, rgba(255,226,120,.2), rgba(255,214,110,.07) 55%, transparent)", opacity: free ? 1 : 0, transition: "opacity 2.6s ease 1s" }} />
        <Flies swarm={swarm} holds={holds} name={name} still={flow.still} version={`${flow.run}-${open}-${n}-${line}-${free}-${shown}`} />
        <Cut name="grass" />

        {!open ? <button type="button" aria-label={s.aLid} className="absolute cursor-grab rounded-[60px] outline-none focus-visible:ring-[8px] focus-visible:ring-[rgba(255,236,160,.85)] active:cursor-grabbing" style={{ left: 1030, top: 740, width: 296, height: 300, touchAction: "none" }} {...lidGrab} data-testid="fly-lid" /> : null}
        {n === 6 && !free ? <button type="button" aria-label={s.aFree} className="absolute cursor-grab rounded-[60px] outline-none focus-visible:ring-[8px] focus-visible:ring-[rgba(255,236,160,.85)]" style={{ left: 1010, top: 780, width: 336, height: 440, touchAction: "none" }} {...jarGrab} data-testid="fly-jar" /> : null}
        {SIX.map((i) => (
          <Catch
            key={`${flow.run}-${i}`}
            stage={stage}
            hold={(el) => {
              holds.current[i] = el;
            }}
            can={open && !preview && !caught.includes(i) && !flow.letter}
            label={s.aCatch(i + 1)}
            testid={`fly-${i}`}
            onMove={(g) => carry(i, g)}
            onDrop={(g) => drop(i, g)}
            onTap={() => into(i)}
          />
        ))}

        {shown && phase === "lid" ? <Cue from={{ x: LID.x, y: LID.y }} to={{ x: LID.x + 90, y: LID.y - 170 }} still={flow.still} delay={1.3} tint="255,240,170" /> : null}
        {phase === "catch" && n === 0 && !touched ? <Cue from={HAUNTS[0]} to={{ x: MOUTH.x, y: MOUTH.y + 40 }} still={flow.still} delay={1.4} tint="255,240,170" /> : null}
        {phase === "full" ? <Cue from={{ x: 1178, y: 960 }} to={{ x: 1178, y: 660 }} still={flow.still} delay={1.2} tint="255,240,170" /> : null}
      </Scene>

      <Over stage={stage} at={{ x: 1200, y: 235 }} className="pointer-events-none z-10 flex w-[min(86cqw,560px)] -translate-x-1/2 justify-center">
        <AnimatePresence mode="wait">{line !== null && !flow.letter ? <Title key={`line-${line}`} line={lines[line]} still={flow.still} delay={0.05} size={0.92} testid="fly-line" /> : null}</AnimatePresence>
      </Over>
      <Over stage={stage} at={{ x: 1200, y: 1390 }} className="z-10 -translate-x-1/2 -translate-y-1/2">
        {written && !flow.letter ? (
          <ReadButton onClick={readIt} still={flow.still} delay={0.7}>
            {s.read}
          </ReadButton>
        ) : null}
      </Over>
      <Hint text={hint} at="bottom" delay={phase === "lid" ? 0.9 : phase === "full" ? 1.4 : 0.5} />
      <span className="sr-only">{giftString(data.locale, "coverFor", { name: data.recipientName })}</span>
    </GiftShell>
  );
}

/** What a finger takes hold of when it catches one: a soft round place that goes wherever the firefly does. */
function Catch({ stage, hold, can, label, testid, onMove, onDrop, onTap }: { stage: Stage; hold: (el: HTMLElement | null) => void; can: boolean; label: string; testid: string; onMove: (g: Grab) => void; onDrop: (g: Grab) => void; onTap: () => void }) {
  const grab = useGrab(stage, { start: () => can, move: onMove, end: onDrop, tap: onTap });
  return (
    <div ref={hold} className="absolute top-0 left-0" style={{ width: 0, height: 0 }}>
      {can ? <button type="button" aria-label={label} className="absolute cursor-grab rounded-full outline-none focus-visible:ring-[7px] focus-visible:ring-[rgba(255,240,170,.9)] active:cursor-grabbing" style={{ left: -74, top: -74, width: 148, height: 148, touchAction: "none" }} {...grab} data-testid={testid} /> : null}
    </div>
  );
}

/** A paper tag on a piece of twine, lit from below by what is left in the jar. */
function Tag({ children }: { children: ReactNode }) {
  const cut = "calc(9*var(--u))";
  return (
    <div className="relative flex max-h-full w-[min(82cqw,430px)] flex-col" style={{ filter: "drop-shadow(0 calc(2*var(--u)) calc(4*var(--u)) rgba(0,0,0,.55))" }}>
      <svg aria-hidden="true" viewBox="0 0 60 80" className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2" style={{ bottom: "calc(100% - 7.4*var(--u))", width: "calc(15*var(--u))", height: "calc(20*var(--u))" }} fill="none" strokeLinecap="round">
        <path d="M30 76C22 52 20 26 27 -4M30 76C39 54 40 24 34 -4" stroke="#6d5430" strokeWidth="2.6" />
        <path d="M30 76C22 52 20 26 27 -4M30 76C39 54 40 24 34 -4" stroke="#c9a869" strokeWidth="1.5" strokeDasharray="3 1.4" />
      </svg>
      <div className="relative flex min-h-0 flex-col" style={{ clipPath: `polygon(${cut} 0, calc(100% - ${cut}) 0, 100% ${cut}, 100% 100%, 0 100%, 0 ${cut})`, background: "linear-gradient(to top, #fff0c2 0%, #f3e4bf 30%, #e9dab6 100%)", color: "#33291a", padding: "calc(16*var(--u)) calc(8*var(--u)) calc(8*var(--u))" }}>
        <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: PAPER_GRAIN, mixBlendMode: "multiply" }} />
        <span aria-hidden="true" className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full" style={{ top: "calc(4*var(--u))", width: "calc(7*var(--u))", height: "calc(7*var(--u))", background: "radial-gradient(circle, #14110b 0 34%, #b58a45 36% 60%, #8a662e 66% 72%, transparent 74%)" }} />
        <div className="relative flex min-h-0 flex-col">{children}</div>
      </div>
    </div>
  );
}

function Figure({ photo }: { photo: GiftPhoto }) {
  const wide = !!photo.width && !!photo.height && photo.width > photo.height;
  return (
    <figure className="m-0 flex flex-col items-center">
      <img src={photo.url} alt={photo.alt ?? ""} draggable={false} className="block w-full object-cover" style={{ aspectRatio: wide ? "4 / 3" : "4 / 5", maxHeight: "44cqh" }} />
      {photo.caption ? (
        <figcaption className="pt-[calc(4*var(--u))] text-center text-[calc(4.3*var(--u))] leading-[1.3] italic [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-display)" }}>
          {photo.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
