"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import type { GiftPhoto } from "@/lib/gift/schema";
import type { TemplateProps } from "../types";
import { giftString } from "../_shared/i18n";
import { PAPER_GRAIN } from "../_shared/cover-kit";
import { playGlow, playPeg, playRustle, playSlosh } from "../_shared/night/sfx";
import { Cue, GiftShell, Hint, Over, ReadButton, StepNote, useFlow } from "../_shared/scene/kit";
import { cornersOf, Cut, placeOf, Plate, Scene, useArt, useGrab, useStage, useTween, type P2 } from "../_shared/scene/stage";
import { clamp, easeInOut, easeOut } from "../_shared/scene/fit";
import { fieldsSchema, type DarkroomFields } from "./schema";
import { between, developing, HUNG, layOn, pegsFor, PRINT, ROCKS, upright } from "./print";
import { ART } from "./art-map";

const S = {
  en: {
    rock: "rock the tray",
    more: "keep rocking",
    lift: "there it is. lift it out",
    next: "the next one",
    cord: "pull the cord",
    read: "read the back",
    aRock: "Rock the tray",
    aLift: "Hang the print on the line",
    aCord: "Pull the light cord",
    aLook: (n: number) => `Look at photo ${n}`,
    close: "Put it back",
    roll: "the good ones",
    mark: "printed by hand",
  },
  es: {
    rock: "mece la cubeta",
    more: "sigue meciendo",
    lift: "ahí está. sácala",
    next: "la siguiente",
    cord: "tira del cordón",
    read: "leer el dorso",
    aRock: "Mece la cubeta",
    aLift: "Cuelga la copia en la cuerda",
    aCord: "Tira del cordón de la luz",
    aLook: (n: number) => `Mira la foto ${n}`,
    close: "Vuelve a colgarla",
    roll: "las buenas",
    mark: "copiada a mano",
  },
};

const FOCUS = { x: 1217, y: 785, w: 738, h: 1430 };
const TRAY = cornersOf(ART, "sheet");
const TRAY_MID: P2 = { x: 1200, y: 1262 };
const LIQUID = cornersOf(ART, "liquid");
const SLOTS = cornersOf(ART, "slots");
/** The cord hangs a little further in than it was rendered, clear of a phone's edge. */
const CORD_IN = 40;
const KNOB: P2 = { x: placeOf(ART, "knob").x - CORD_IN, y: placeOf(ART, "knob").y };
const LOOK: P2 = { x: 1217, y: 720 };
/** How far the cord comes down before the light goes on, and which way it hangs. */
const PULL = 92;
const CORD_LEAN = -0.09;
const slotMid = (slot: number): P2 => ({ x: SLOTS[slot].x, y: SLOTS[slot].y - HUNG.up + (HUNG.w * PRINT.h) / PRINT.w / 2 });

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<DarkroomFields>) {
  const s = S[data.locale] ?? S.en;
  const roll = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    return (parsed.success && parsed.data.roll.trim()) || s.roll;
  }, [data.fields, s.roll]);
  const photos: readonly (GiftPhoto | null)[] = data.photos.length ? data.photos.slice(0, 6) : [null];
  const n = photos.length;
  const pegs = pegsFor(n);

  const root = useRef<HTMLDivElement>(null);
  const stage = useStage(root, ART, FOCUS);
  const shown = useArt(ART, stage.phone, ["red", "sheet-red", "pegs-red", "cord-red", "water-a", "water-b"]);

  const preview = mode === "preview";
  const [hung, setHung] = useState(preview ? n : 0);
  const [started, setStarted] = useState(false);
  const [there, setThere] = useState(false);
  const [out, setOut] = useState(false);
  const [lit, setLit] = useState(preview);
  const [look, setLook] = useState<number | null>(null);
  const dev = useMotionValue(0);
  const rock = useMotionValue(0);
  const pull = useMotionValue(0);
  const pose = useMotionValue(layOn(TRAY));
  const quad = useRef<P2[]>(TRAY);
  /** The print was finished under this very finger: it has to be let go of before it can be lifted. */
  const same = useRef(false);
  const busy = useRef(false);
  const way = useRef(0);
  const switched = useRef(false);
  const tween = useTween();

  const flow = useFlow(data, mode, onEvent, () => {
    tween.stop();
    [dev, rock, pull].forEach((v) => v.set(0));
    busy.current = false;
    switched.current = false;
    setHung(0);
    setStarted(false);
    setThere(false);
    setOut(false);
    setLit(false);
    setLook(null);
  });
  const mute = flow.audio.muted;
  const all = hung >= n;

  /** Some of the photo has come up. */
  const bring = (d: number) => {
    const v = Math.min(1, d);
    dev.set(v);
    if (v < 1 || there) return;
    setThere(true);
    playGlow(mute, { ms: 900 });
  };
  /** One rock of the tray by itself, for a tap. */
  const rockOnce = () => {
    if (busy.current || there || all) return;
    flow.begin();
    setStarted(true);
    playSlosh(mute, { ms: 620 });
    const to = dev.get() + 0.25;
    way.current = way.current > 0 ? -1 : 1;
    animate(rock, [0, way.current, 0], { duration: flow.reduce ? 0.01 : 0.9, ease: "easeInOut" });
    animate(dev, Math.min(1, to), { duration: flow.reduce ? 0.01 : 0.8 }).then(() => bring(to));
  };
  const fly = (to: readonly P2[], ms: number, done: () => void) => {
    const from = quad.current;
    busy.current = true;
    tween.run(
      flow.reduce ? 1 : ms,
      (t) => {
        quad.current = between(from, to, easeInOut(t));
        pose.set(layOn(quad.current));
      },
      () => {
        busy.current = false;
        done();
      },
    );
  };
  const hang = () => {
    if (busy.current || !there) return;
    flow.begin();
    if (!out) {
      quad.current = TRAY;
      pose.set(layOn(TRAY));
      setOut(true);
      playSlosh(mute, { ms: 420, level: 0.7 });
    }
    fly(upright(slotMid(pegs[hung]), HUNG.w), 720, () => {
      playPeg(mute);
      setHung(hung + 1);
      setOut(false);
      setThere(false);
      dev.set(0);
      rock.set(0);
      flow.pct(5 + Math.round(((hung + 1) / n) * 20));
    });
  };

  const trayGrab = useGrab(stage, {
    start: () => {
      if (busy.current || all) return false;
      flow.begin();
      same.current = false;
    },
    move: (g) => {
      if (busy.current || all) return;
      if (!there) {
        if (!started) setStarted(true);
        const to = Math.sign(g.sx);
        if (to && to !== way.current && Math.abs(g.sx) > 1.5) {
          way.current = to;
          playSlosh(mute, { ms: 560 });
        }
        rock.set(clamp(rock.get() + g.sx / 150, -1, 1));
        const d = dev.get() + Math.abs(g.sx) / ROCKS;
        if (d >= 1) same.current = true;
        bring(d);
        return;
      }
      if (same.current) {
        rock.set(clamp(rock.get() + g.sx / 150, -1, 1));
        return;
      }
      const t = easeOut(clamp(-g.dy / 330, 0, 1));
      if (!out) {
        if (t < 0.04) return;
        setOut(true);
        playSlosh(mute, { ms: 420, level: 0.7 });
      }
      quad.current = between(TRAY, upright({ x: TRAY_MID.x + g.dx, y: TRAY_MID.y + g.dy }, 400, clamp(g.vx / 9000, -0.12, 0.12)), t);
      pose.set(layOn(quad.current));
    },
    end: (g) => {
      if (busy.current) return;
      animate(rock, 0, { type: "spring", stiffness: 46, damping: 7 });
      if (!out) return;
      if (-g.dy > 120) return hang();
      fly(TRAY, 260, () => setOut(false));
    },
    tap: () => (there ? hang() : rockOnce()),
  });

  const light = () => {
    if (lit || !all || switched.current) return;
    switched.current = true;
    flow.begin();
    playPeg(mute, 0.9);
    flow.after(flow.reduce ? 0 : 90, () => {
      setLit(true);
      playGlow(mute, { ms: 1500 });
      flow.pct(28);
    });
  };
  const cordGrab = useGrab(stage, {
    start: () => {
      if (!all || lit) return false;
      flow.begin();
    },
    move: (g) => {
      const v = clamp(g.dy, 0, PULL);
      pull.set(v);
      if (v >= PULL) light();
    },
    end: () => void animate(pull, 0, { type: "spring", stiffness: 320, damping: 11 }),
    tap: () => {
      animate(pull, [0, PULL, 0], { duration: flow.reduce ? 0.01 : 0.5, times: [0, 0.4, 1] });
      flow.after(flow.reduce ? 0 : 190, light);
    },
  });
  const readIt = () => {
    setLook(null);
    playRustle(mute, { ms: 420 });
    flow.open();
  };
  const see = (i: number | null) => {
    setLook(i);
    playRustle(mute, { ms: 220 });
  };

  const phase = lit ? "lit" : all ? "cord" : out ? "out" : there ? "there" : started ? "rock" : "blank";
  const hint = !shown || preview || flow.letter ? null : phase === "blank" ? (hung ? s.next : s.rock) : phase === "rock" ? (hung ? null : s.more) : phase === "there" ? (hung < 2 ? s.lift : null) : phase === "cord" ? s.cord : null;
  const next = phase === "blank" || phase === "rock" ? rockOnce : phase === "there" ? hang : phase === "cord" ? light : phase === "lit" ? readIt : null;

  // the tray and all that is in it, tipping from one side to the other
  const tipX = useTransform(rock, (v) => v * 13);
  const tipTurn = useTransform(rock, (v) => v * 0.9);
  const waterA = useTransform(rock, (v) => 0.42 + 0.5 * Math.max(0, v));
  const waterB = useTransform(rock, (v) => 0.3 + 0.6 * Math.max(0, -v));
  const waterX = useTransform(rock, (v) => v * 34);
  const cordX = useTransform(pull, (v) => v * CORD_LEAN);
  const now = photos[Math.min(hung, n - 1)];

  return (
    <GiftShell
      flow={flow}
      data={data}
      id="darkroom"
      phase={phase}
      room="#0c0201"
      songAt="22%" // on the wall
      ink="#FFF3E6"
      rootRef={root}
      next={next}
      dim="rgba(20,17,14,.6)"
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
          enter={{ initial: { opacity: 0, rotateY: -74, x: 24 }, animate: { opacity: 1, rotateY: 0, x: 0 }, exit: { opacity: 0, rotateY: 60, x: -24 } }}
          onStep={() => playRustle(mute, { ms: 200 })}
          onEvent={onEvent}
          onReact={onReact}
          onMakeOne={onMakeOne}
          card={({ step, index, inner }) => (step.kind === "photo" ? <Copy>{inner}</Copy> : <BackOfPrint mark={s.mark} pencil={`${roll}, ${index + 1}`}>{inner}</BackOfPrint>)}
          photo={(p) => <Figure photo={p} />}
        />
      }
    >
      <Scene
        stage={stage}
        shown={shown}
        lean={flow.letter ? 1.05 : 1}
        plates={[
          { name: "red", show: 1 },
          { name: "lit", show: lit ? 1 : 0, fade: 0.4 },
        ]}
      >
        <Tape text={roll} lit={lit} />
        {!all ? (
          <motion.div key={`sheet-${flow.run}-${hung}`} className="pointer-events-none absolute inset-0" style={{ x: tipX, rotate: tipTurn, transformOrigin: `${TRAY_MID.x}px ${TRAY_MID.y}px` }} initial={flow.still || hung === 0 ? false : { opacity: 0 }} animate={{ opacity: out ? 0 : 1 }} transition={{ duration: out ? 0.16 : 0.6, delay: out ? 0.05 : 0 }}>
            <Cut name="sheet-red" />
            <InTray photo={now} dev={dev} name={data.recipientName} />
          </motion.div>
        ) : null}
        {!lit ? (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ mixBlendMode: "screen", clipPath: `polygon(${LIQUID.map((p) => `${p.x}px ${p.y}px`).join(",")})` }}>
            <motion.div className="absolute inset-0" style={{ opacity: waterA, x: waterX }}>
              <Plate name="water-a" fade={0} />
            </motion.div>
            <motion.div className="absolute inset-0" style={{ opacity: waterB, x: waterX, mixBlendMode: "screen" }}>
              <Plate name="water-b" fade={0} />
            </motion.div>
          </div>
        ) : null}

        {photos.slice(0, hung).map((p, i) => (
          <Hung key={`${flow.run}-${i}`} photo={p} slot={pegs[i]} lit={lit} still={flow.still} name={data.recipientName} label={s.aLook(i + 1)} onLook={lit && look === null && !flow.letter ? () => see(i) : undefined} index={i} />
        ))}
        <Cut name="pegs-red" />
        <Cut name="pegs-lit" show={lit ? 1 : 0} fade={0.4} />

        {/* the cord: what hangs from the ceiling stays, what is pulled comes down along it */}
        {(["cord-red", "cord-lit"] as const).map((c) => (
          <div key={c} className="pointer-events-none absolute inset-0" style={{ left: -CORD_IN, right: CORD_IN, opacity: c === "cord-red" || lit ? 1 : 0, transition: "opacity .4s ease" }}>
            <Cut name={c} style={{ clipPath: "inset(0 0 62% 0)" }} />
            <motion.div className="absolute inset-0" style={{ x: cordX, y: pull }}>
              <Cut name={c} />
            </motion.div>
          </div>
        ))}

        {!all ? (
          <motion.div className="pointer-events-none absolute top-0 left-0" style={{ width: PRINT.w, height: PRINT.h, transformOrigin: "0 0", transform: pose, opacity: out ? 1 : 0 }} data-testid="dark-flying">
            <Copied photo={now} lit={false} name={data.recipientName} />
          </motion.div>
        ) : null}

        {!all && !preview ? <button type="button" aria-label={there ? s.aLift : s.aRock} className="absolute cursor-grab rounded-[60px] outline-none focus-visible:ring-[8px] focus-visible:ring-[rgba(255,190,170,.85)] active:cursor-grabbing" style={{ left: 880, top: 1000, width: 640, height: 520, touchAction: "none" }} {...trayGrab} data-testid="dark-tray" /> : null}
        {all && !lit ? <button type="button" aria-label={s.aCord} className="absolute cursor-grab rounded-full outline-none focus-visible:ring-[8px] focus-visible:ring-[rgba(255,190,170,.85)] active:cursor-grabbing" style={{ left: KNOB.x - 110, top: KNOB.y - 210, width: 220, height: 330, touchAction: "none" }} {...cordGrab} data-testid="dark-cord" /> : null}

        {shown && phase === "blank" && hung === 0 ? <Cue from={{ x: 1060, y: 1290 }} to={{ x: 1340, y: 1290 }} still={flow.still} delay={1.3} tint="255,176,150" /> : null}
        {phase === "there" && hung === 0 ? <Cue from={{ x: 1200, y: 1290 }} to={{ x: 1200, y: 930 }} still={flow.still} delay={0.8} tint="255,176,150" /> : null}
        {phase === "cord" ? <Cue from={{ x: KNOB.x, y: KNOB.y }} to={{ x: KNOB.x - 8, y: KNOB.y + 130 }} still={flow.still} delay={0.9} tint="255,176,150" /> : null}

        <div aria-hidden="true" className="pointer-events-none absolute" style={{ left: -400, top: -400, width: ART.w + 800, height: ART.h + 800, background: "rgba(16,13,10,.66)", opacity: look === null ? 0 : 1, transition: "opacity .35s ease" }} />
        <AnimatePresence>{look !== null ? <Closer key={look} photo={photos[look]} from={slotMid(pegs[look])} still={flow.still} name={data.recipientName} /> : null}</AnimatePresence>
      </Scene>

      {look !== null ? <button type="button" aria-label={s.close} className="absolute inset-0 z-20 cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-white/60 focus-visible:ring-inset" onClick={() => see(null)} data-testid="dark-close" /> : null}
      <Over stage={stage} at={TRAY_MID} className="z-10 -translate-x-1/2 -translate-y-1/2">
        {lit && !flow.letter && look === null ? (
          <ReadButton onClick={readIt} still={flow.still} delay={0.9}>
            {s.read}
          </ReadButton>
        ) : null}
      </Over>
      <Hint text={hint} at="bottom" offset="calc(max(14px, 4*var(--u)) + env(safe-area-inset-bottom))" delay={phase === "blank" && hung === 0 ? 0.9 : 0.35} />
      <span className="sr-only">{giftString(data.locale, "coverFor", { name: data.recipientName })}</span>
    </GiftShell>
  );
}

type MV = ReturnType<typeof useMotionValue<number>>;
const BORDER = 22;
const INSIDE: CSSProperties = { position: "absolute", left: BORDER, top: BORDER, width: PRINT.w - 2 * BORDER, height: PRINT.h - 2 * BORDER };

/** What is on the paper: their photo, or their name if there is none yet. */
function Picture({ photo, name, style }: { photo: GiftPhoto | null; name: string; style?: CSSProperties }) {
  if (photo) return <img src={photo.url} alt="" draggable={false} className="max-w-none object-cover" style={{ ...INSIDE, ...style }} />;
  return (
    <span className="grid place-items-center text-center" style={{ ...INSIDE, ...style, background: "#ddd6ca", color: "#3a332c", fontFamily: "var(--gift-font-hand)", fontSize: 76, lineHeight: 1 }}>
      {name}
    </span>
  );
}

/** The photo coming up on the sheet at the bottom of the tray, through the water. */
function InTray({ photo, dev, name }: { photo: GiftPhoto | null; dev: MV; name: string }) {
  const opacity = useTransform(dev, (d) => developing(d).opacity);
  const filter = useTransform(dev, (d) => developing(d).filter);
  return (
    <div className="absolute top-0 left-0" style={{ width: PRINT.w, height: PRINT.h, transformOrigin: "0 0", transform: layOn(TRAY), mixBlendMode: "multiply" }} data-testid="dark-sheet">
      <motion.div className="absolute inset-0" style={{ opacity, filter }}>
        <Picture photo={photo} name={name} />
      </motion.div>
    </div>
  );
}

/** A finished print: in colour, and over it the same one as it looks by the red lamp. */
function Copied({ photo, lit, name, shade = 0 }: { photo: GiftPhoto | null; lit: boolean; name: string; shade?: number }) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: "#f3eee3", boxShadow: "0 10px 26px rgba(0,0,0,.42)" }}>
      <Picture photo={photo} name={name} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(105deg, #dc2415, #b3170c)", isolation: "isolate", opacity: lit ? 0 : 1, transition: "opacity .4s ease" }}>
        <Picture photo={photo} name={name} style={{ filter: "grayscale(1) contrast(1.12)", mixBlendMode: "multiply" }} />
        <span className="absolute inset-0" style={{ background: "#120100", opacity: shade }} />
      </div>
      <span className="absolute inset-0" style={{ background: "linear-gradient(118deg, rgba(255,255,255,.14), transparent 34%, transparent 70%, rgba(0,0,0,.12))" }} />
    </div>
  );
}

/** On the line, by its peg, still swinging a little. */
function Hung({ photo, slot, lit, still, name, label, onLook, index }: { photo: GiftPhoto | null; slot: number; lit: boolean; still: boolean; name: string; label: string; onLook?: () => void; index: number }) {
  const k = HUNG.w / PRINT.w;
  const mid = slotMid(slot);
  const h = PRINT.h * k;
  return (
    <motion.div className="absolute" style={{ left: mid.x - HUNG.w / 2, top: mid.y - h / 2, width: HUNG.w, height: h, transformOrigin: `50% ${HUNG.up}px` }} initial={still ? false : { rotate: 0 }} animate={still ? undefined : { rotate: [0, 5, -3.4, 2, -1, 0.4] }} transition={{ duration: 2.6, ease: "easeInOut" }}>
      <div className="pointer-events-none absolute top-0 left-0" style={{ width: PRINT.w, height: PRINT.h, transformOrigin: "0 0", transform: `scale(${k})` }} data-testid={`dark-hung-${index}`}>
        <Copied photo={photo} lit={lit} name={name} shade={[0, 0.12, 0.3, 0.1, 0.22, 0.36][slot]} />
      </div>
      {onLook ? <button type="button" aria-label={label} className="absolute inset-0 cursor-pointer outline-none focus-visible:ring-[6px] focus-visible:ring-white/80" onClick={onLook} data-testid={`dark-look-${index}`} /> : null}
    </motion.div>
  );
}

/** Taken off the line for a moment, to be looked at. */
function Closer({ photo, from, still, name }: { photo: GiftPhoto | null; from: P2; still: boolean; name: string }) {
  const k = HUNG.w / PRINT.w;
  const back = { x: from.x - LOOK.x, y: from.y - LOOK.y, scale: k };
  return (
    <motion.div className="pointer-events-none absolute" style={{ left: LOOK.x - PRINT.w / 2, top: LOOK.y - PRINT.h / 2, width: PRINT.w, height: PRINT.h }} initial={still ? { opacity: 0, scale: 1.55 } : back} animate={{ x: 0, y: 0, scale: 1.55, opacity: 1 }} exit={still ? { opacity: 0 } : { ...back, opacity: [1, 1, 0] }} transition={{ duration: still ? 0.15 : 0.45, ease: [0.3, 0, 0.2, 1] }} data-testid="dark-closer">
      <Copied photo={photo} lit name={name} />
      {photo?.caption ? (
        <p className="absolute inset-x-0 text-center leading-[1.15] text-balance" style={{ top: PRINT.h + 18, fontFamily: "var(--gift-font-hand)", fontSize: 34, color: "#fff6e8", textShadow: "0 0 14px rgba(0,0,0,.7)" }}>
          {photo.caption}
        </p>
      ) : null}
    </motion.div>
  );
}

const TAPE_W = 420;
const TAPE_H = 66;
const TAPE: P2[] = [
  { x: 1012, y: 872 },
  { x: 1392, y: 862 },
  { x: 1402, y: 924 },
  { x: 1006, y: 936 },
];
/** A strip of tape on the bench, what is on the roll written on it with a marker. */
function Tape({ text, lit }: { text: string; lit: boolean }) {
  const torn = "polygon(1.2% 0, 0 18%, 1.4% 34%, .3% 52%, 1.5% 70%, .2% 86%, 1% 100%, 99% 100%, 100% 82%, 98.7% 64%, 99.8% 47%, 98.6% 28%, 99.7% 12%, 98.9% 0)";
  const size = Math.min(44, (TAPE_W - 44) / Math.max(4, text.length * 0.43));
  return (
    <div className="pointer-events-none absolute top-0 left-0" style={{ width: TAPE_W, height: TAPE_H, transformOrigin: "0 0", transform: tapeCss() }} data-testid="dark-tape">
      <div className="absolute inset-0" style={{ clipPath: torn, background: "#d9cba6" }}>
        <span className="absolute inset-0" style={{ backgroundImage: PAPER_GRAIN, mixBlendMode: "multiply" }} />
        <span className="absolute inset-0" style={{ background: "linear-gradient(100deg, #a2160b, #6d0d06)", opacity: lit ? 0 : 1, transition: "opacity .4s ease" }} />
        <span className="absolute inset-0 grid place-items-center whitespace-nowrap" style={{ fontFamily: "var(--gift-font-hand)", fontWeight: 700, fontSize: size, lineHeight: 1, color: lit ? "#2a2420" : "#1d0301", transition: "color .4s ease" }}>
          {text}
        </span>
      </div>
    </div>
  );
}
const tapeCss = () => layTape;
const layTape = (() => {
  // the same laying as a print's, for a strip of another shape
  const k = PRINT.w / TAPE_W;
  const j = PRINT.h / TAPE_H;
  return `${layOn(TAPE)} scale(${k}, ${j})`;
})();

/** The back of a print: cool white, what the paper's maker prints across it, a number in pencil. */
function BackOfPrint({ mark, pencil, children }: { mark: string; pencil: string; children: ReactNode }) {
  const row = Array.from({ length: 7 }, () => mark).join("     ");
  return (
    <div className="relative flex max-h-full w-[min(84cqw,440px)] flex-col overflow-hidden" style={{ background: "linear-gradient(160deg, #faf8f3, #eeebe3)", color: "#25304a", borderRadius: "calc(.5*var(--u))", boxShadow: "0 calc(3*var(--u)) calc(10*var(--u)) rgba(0,0,0,.55)", padding: "calc(7*var(--u)) calc(7.5*var(--u)) calc(8*var(--u))" }}>
      <span aria-hidden="true" className="pointer-events-none absolute" style={{ inset: "-30%", transform: "rotate(-24deg)", color: "#7d8799", opacity: 0.13, fontFamily: "var(--gift-font-body)", fontSize: "calc(3*var(--u))", letterSpacing: ".18em", whiteSpace: "pre", lineHeight: "calc(17*var(--u))" }}>
        {Array.from({ length: 16 }, (_, i) => (
          <span key={i} className="block" style={{ marginLeft: `${(i % 2) * -9}%` }}>
            {row}
          </span>
        ))}
      </span>
      <span aria-hidden="true" className="relative mb-[calc(3.5*var(--u))] self-end text-right leading-none" style={{ fontFamily: "var(--gift-font-hand)", fontSize: "calc(3.9*var(--u))", color: "#6a6d75", transform: "rotate(-1.6deg)" }}>
        {pencil}
      </span>
      <div className="relative flex min-h-0 flex-col">{children}</div>
    </div>
  );
}

function Copy({ children }: { children: ReactNode }) {
  return (
    <div className="relative max-h-full w-[min(82cqw,420px)]" style={{ background: "#f7f4ec", boxShadow: "0 calc(3*var(--u)) calc(10*var(--u)) rgba(0,0,0,.55)", padding: "calc(3.6*var(--u))" }}>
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
        <figcaption className="pt-[calc(3.4*var(--u))] pb-[calc(.6*var(--u))] text-center text-[calc(5.2*var(--u))] leading-[1.15] [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-hand)", color: "#2b2a2c" }}>
          {photo.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
