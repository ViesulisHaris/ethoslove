"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { parseRichText } from "@/lib/gift/rich-text";
import type { TemplateProps } from "../types";
import { useGiftStrings } from "../_shared/i18n";
import { useGiftAudio } from "../_shared/hooks/use-gift-audio";
import { MessageBody } from "../_shared/MessageBody";
import { Countdown } from "../_shared/Countdown";
import { SurpriseReveal } from "../_shared/SurpriseReveal";
import { EndScreen } from "../_shared/EndScreen";
import { SoundToggle } from "../_shared/SoundToggle";
import { useContainerSize } from "../_shared/hooks/use-container-size";
import { hashString, mulberry32 } from "../_shared/random";
import { COVER_VARS, PAPER_GRAIN } from "../_shared/cover-kit";
import { fieldsSchema, type PaperHeartsFields } from "./schema";
import { Clouds, Couple, Filters, Hills, Moon, PAPER, PALETTES, PaperHeart, Stars, type Palette } from "./art";
import { HEART_BOX, HEART_NOTCH, MOON, VB, hangingLayout, heartsDrop, landing, type Hanging } from "./layout";

const S = {
  en: {
    forName: "for {name}",
    tap: "tap a heart",
    read: "read the letter",
    heart: "Heart {i} of {n}",
    reasons: ["you laugh at my worst jokes", "you always save me the last bite", "home is wherever you are", "you make ordinary days good"],
  },
  es: {
    forName: "para {name}",
    tap: "toca un corazón",
    read: "lee la carta",
    heart: "Corazón {i} de {n}",
    reasons: ["te ríes de mis peores chistes", "siempre me guardas el último bocado", "mi casa es donde estés tú", "haces buenos los días normales"],
  },
};

const HAND = "var(--gift-font-hand)";
const INK = "#3A2A2A";

/** A length in the scene's own units (the look test's 1080 × 1920), on screen. */
const u = (n: number) => `calc(${n.toFixed(2)} * var(--su))`;

/**
 * The stage: the scene's wide picture (4400 × 1920 units) covering the gift like a background photo.
 * A phone sees its middle, a laptop sees all of it; the couple, the moon and the hearts are always in.
 */
const STAGE_H = `max(100cqh, calc(100cqw * ${(VB.h / VB.w).toFixed(5)}))`;
const STAGE: CSSProperties = {
  position: "absolute",
  left: "50%",
  top: "50%",
  width: `max(100cqw, calc(100cqh * ${(VB.w / VB.h).toFixed(5)}))`,
  height: STAGE_H,
  transform: "translate(-50%, -50%)",
  ["--su" as string]: `calc(${STAGE_H} / ${VB.h})`,
};

type Stage = "scene" | "letter";

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<PaperHeartsFields>) {
  const reduce = !!useReducedMotion();
  const s = S[data.locale] ?? S.en;
  const preview = mode === "preview";
  const audio = useGiftAudio(data.music, !preview);
  const fields = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    return parsed.success ? parsed.data : fieldsSchema.parse({});
  }, [data.fields]);
  const palette = PALETTES[fields.sky];

  // The sender's own lines; with none, the template's four; with one or two, topped up to three.
  const reasons = useMemo(() => {
    const own = fields.reasons.map((r) => r.trim()).filter(Boolean).slice(0, 5);
    if (!own.length) return s.reasons;
    if (own.length >= 3) return own;
    return [...own, ...s.reasons.filter((r) => !own.includes(r))].slice(0, 3);
  }, [fields.reasons, s.reasons]);
  const hearts = hangingLayout(reasons.length);
  const n = hearts.length;
  // On a phone on its side the hearts come down their strings, clear of the top of the screen.
  const rootRef = useRef<HTMLDivElement>(null);
  const size = useContainerSize(rootRef);
  const drop = size.ready ? heartsDrop(size.width, size.height, hearts) : 0;

  const [taken, setTaken] = useState<number[]>([]);
  const [night, setNight] = useState(false);
  const [canRead, setCanRead] = useState(false);
  const [stage, setStage] = useState<Stage>("scene");
  const [run, setRun] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const id = useId().replace(/:/g, "");
  const ids = { lift: `ph-lift-${id}`, cut: `ph-cut-${id}` };

  const take = (i: number) => {
    if (preview || taken.includes(i) || stage !== "scene") return;
    if (!taken.length) {
      void audio.start();
      onEvent?.({ type: "started" });
    }
    const next = [...taken, i];
    setTaken(next);
    onEvent?.({ type: "progress", pct: Math.round((next.length / n) * 60) });
    if (next.length === n) {
      // Night falls once the last heart has landed; the button waits for the stars.
      timers.current.push(setTimeout(() => setNight(true), reduce ? 0 : 1500));
      timers.current.push(setTimeout(() => setCanRead(true), reduce ? 150 : 4300));
    }
  };
  const openLetter = () => {
    setStage("letter");
    onEvent?.({ type: "progress", pct: 70 });
  };
  const replay = () => {
    clearTimers();
    setTaken([]);
    setNight(false);
    setCanRead(false);
    setStage("scene");
    setRun((r) => r + 1);
  };

  const last = taken.length ? taken[taken.length - 1] : null;
  const instant = reduce || preview;
  const sway = !instant && !night;

  return (
    <div ref={rootRef} className="absolute inset-0 overflow-hidden select-none" style={{ ...COVER_VARS, background: palette.ink, color: palette.ink, fontFamily: "var(--gift-font-body)" }}>
      <Filters ids={ids} shadow={palette.shadow} />

      <div style={STAGE} aria-hidden={stage === "letter" || undefined}>
        <motion.div className="absolute inset-0" initial={false} animate={{ backgroundColor: night ? palette.night : palette.sky }} transition={{ duration: instant ? 0 : 2.6, ease: "easeInOut" }} />
        {night ? <Stars key={`stars-${run}`} instant={reduce} lift={ids.lift} /> : null}
        <motion.div className="absolute inset-0" initial={false} animate={{ y: night ? "-3.2%" : "0%" }} transition={{ duration: reduce ? 0 : 3, ease: [0.3, 0, 0.2, 1] }}>
          <motion.div
            className="absolute rounded-full"
            style={{
              left: u(MOON.x - VB.x - 620),
              top: u(MOON.y - 620),
              width: u(1240),
              height: u(1240),
              background: `radial-gradient(closest-side, rgba(${palette.glow[0]},.6), rgba(${palette.glow[1]},.22) 55%, rgba(${palette.glow[2]},0) 100%)`,
            }}
            initial={false}
            animate={{ opacity: night ? 1 : 0 }}
            transition={{ duration: reduce ? 0 : 2.4, delay: reduce ? 0 : 0.6 }}
          />
          <Moon lift={ids.lift} />
        </motion.div>
        <Clouds cut={ids.cut} />
        <Hills which={[0, 1]} palette={palette} lift={ids.lift} />
        <Couple figures={fields.figures} ink={palette.ink} lean={night} instant={reduce} cut={ids.cut} />
        <Hills which={[2, 3]} palette={palette} lift={ids.lift} />

        <div className="absolute inset-0" key={`hearts-${run}`}>
          {hearts.map((h, i) => (
            <HangingHeart
              key={i}
              h={h}
              drop={drop}
              index={i}
              n={n}
              k={taken.indexOf(i)}
              label={s.heart.replace("{i}", String(i + 1)).replace("{n}", String(n))}
              seed={`${data.senderName}|${data.recipientName}|${i}`}
              shadow={palette.shadow}
              sway={sway}
              instant={instant}
              disabled={preview || stage !== "scene"}
              onTake={() => take(i)}
            />
          ))}
        </div>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-90 mix-blend-multiply" style={{ backgroundImage: PAPER_GRAIN }} />

      {stage === "scene" ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center px-[calc(6*var(--k))] pb-[calc(6*var(--k))]">
          {last === null ? (
            <>
              <p className="max-w-full truncate text-[calc(7.4*var(--k))] leading-tight" style={{ fontFamily: HAND, color: PAPER.cream, textShadow: "0 1px 6px rgba(30,8,12,.35)" }}>
                {s.forName.replace("{name}", data.recipientName)}
              </p>
              <motion.p
                aria-hidden="true"
                className="mt-[calc(3.2*var(--k))] rounded-full px-[calc(4.5*var(--k))] py-[calc(1.7*var(--k))] text-[calc(3.1*var(--k))] leading-none font-semibold tracking-[0.22em] uppercase"
                style={{ background: "rgba(255,250,244,.9)", color: "var(--gift-accent-deep)", boxShadow: "0 calc(.6*var(--k)) calc(2.4*var(--k)) rgba(60,15,25,.22)" }}
                initial={instant ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9, duration: 0.5 }}
              >
                {s.tap}
              </motion.p>
            </>
          ) : (
            <div className="relative grid w-full place-items-center">
              <AnimatePresence initial={false} mode="popLayout">
                <Slip key={`${run}-${last}`} text={reasons[last]} count={`${taken.length} / ${n}`} tilt={taken.length % 2 ? -1.6 : 1.4} reduce={reduce} />
              </AnimatePresence>
            </div>
          )}
          {canRead ? (
            <motion.button
              type="button"
              onClick={openLetter}
              className="pointer-events-auto mt-[calc(5*var(--k))] rounded-full px-[calc(6*var(--k))] py-[calc(2.6*var(--k))] text-[calc(3.8*var(--k))] leading-none font-semibold shadow-lg outline-none focus-visible:ring-4 focus-visible:ring-white/70"
              style={{ background: "var(--gift-accent)", color: "var(--gift-on-accent)" }}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {s.read} →
            </motion.button>
          ) : null}
        </div>
      ) : (
        <LetterSide key={`letter-${run}`} data={data} mode={mode} palette={palette} reduce={reduce} onEvent={onEvent} onReact={onReact} onMakeOne={onMakeOne} onReplay={preview ? undefined : replay} />
      )}

      <SoundToggle audio={audio} locale={data.locale} className="bg-white/70 text-[#3a1a22]" />
    </div>
  );
}

/** The slip of cream paper the reason is written on. The newest replaces the last. */
function Slip({ text, count, tilt, reduce }: { text: string; count: string; tilt: number; reduce: boolean }) {
  return (
    <motion.div
      className="col-start-1 row-start-1 max-w-[calc(86*var(--k))] px-[calc(6*var(--k))] pt-[calc(3*var(--k))] pb-[calc(2.4*var(--k))] text-center"
      style={{ backgroundColor: PAPER.cream, backgroundImage: PAPER_GRAIN, backgroundBlendMode: "multiply", color: INK, rotate: tilt, boxShadow: "0 calc(1.2*var(--k)) calc(3*var(--k)) rgba(40,10,15,.32)" }}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18, rotate: tilt * 3, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, rotate: tilt, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.97, transition: { duration: 0.25 } }}
      transition={{ type: "spring", stiffness: 170, damping: 18, delay: reduce ? 0 : 0.25 }}
      aria-live="polite"
    >
      <p className="text-[calc(6.2*var(--k))] leading-[1.15] text-balance" style={{ fontFamily: HAND }}>
        {text}
      </p>
      <p className="mt-[calc(1.4*var(--k))] text-[calc(2.6*var(--k))] leading-none font-semibold tracking-[0.25em] opacity-55">{count}</p>
    </motion.div>
  );
}

/**
 * A heart on its string. Tapped, the string is cut and pulls up out of sight, and the heart flutters
 * down, turning over once, to land on the hill in front of the couple. `k` is the order it was taken in.
 */
function HangingHeart({ h, drop, index, n, k, label, seed, shadow, sway, instant, disabled, onTake }: { h: Hanging; drop: number; index: number; n: number; k: number; label: string; seed: string; shadow: string; sway: boolean; instant: boolean; disabled: boolean; onTake: () => void }) {
  const fallen = k >= 0;
  const box = { w: HEART_BOX.w * h.s, h: HEART_BOX.h * h.s };
  // Where it hangs on this screen: the layout's height, let down by `drop` on a short landscape one.
  const y = h.y + drop;
  const fall = useMemo(() => {
    if (!fallen) return null;
    const to = landing(k, n);
    // Translations are in % of the heart's own box, so they stay true at any screen size.
    const px = ((to.x - h.x) / box.w) * 100;
    const py = ((to.y - (y - 2 * h.s)) / box.h) * 100;
    const side = (index % 2 ? -1 : 1) * 38;
    return {
      x: [0, px * 0.2 + side, px * 0.5 - side * 0.8, px * 0.8 + side * 0.4, px].map((v) => `${v}%`),
      y: [0, py * 0.16, py * 0.45, py * 0.78, py].map((v) => `${v}%`),
      rotate: [0, -22, 16, -8, to.tilt],
      rotateY: [0, 110, 220, 320, 360],
      scale: [1, 0.98, 0.96, (to.s / h.s + 1) / 2, to.s / h.s],
    };
  }, [fallen, k, n, h, y, box.w, box.h, index]);

  const swing = 0.9 + (index % 3) * 0.25;
  return (
    <motion.div
      className="absolute top-0 h-full w-0"
      style={{ left: u(h.x - VB.x), transformOrigin: "0 0" }}
      initial={false}
      animate={sway && !fallen ? { rotate: [0, swing, 0, -swing, 0] } : { rotate: 0 }}
      transition={sway && !fallen ? { duration: 5.2 + index * 0.6, repeat: Infinity, ease: "easeInOut", delay: index * 0.35 } : { duration: 0.3 }}
    >
      <motion.div
        aria-hidden="true"
        className="absolute top-0"
        style={{ left: u(-1.5), width: u(3), height: u(y + HEART_NOTCH * h.s + 4), background: PAPER.string, transformOrigin: "50% 0%" }}
        initial={false}
        animate={{ scaleY: fallen ? 0 : 1 }}
        transition={{ duration: instant ? 0 : 0.45, ease: [0.5, 0, 0.9, 0.6] }}
      />
      <motion.button
        type="button"
        aria-label={label}
        aria-hidden={fallen || undefined}
        disabled={disabled || fallen}
        tabIndex={fallen ? -1 : undefined}
        onClick={onTake}
        className="absolute rounded-[40%] outline-none focus-visible:ring-4 focus-visible:ring-white/80 disabled:cursor-default"
        style={{ left: u(HEART_BOX.x * h.s), top: u(y + HEART_BOX.y * h.s), width: u(box.w), height: u(box.h), transformPerspective: 700, cursor: fallen || disabled ? undefined : "pointer" }}
        initial={false}
        animate={fall ?? { x: "0%", y: "0%", rotate: 0, rotateY: 0, scale: 1 }}
        transition={fall && !instant ? { duration: 1.75, ease: "easeInOut", times: [0, 0.22, 0.5, 0.78, 1] } : { duration: 0 }}
        whileTap={fallen || disabled ? undefined : { scale: 0.94 }}
      >
        <PaperHeart seed={seed} scale={h.s} color={PAPER.hearts[h.tone]} shadow={shadow} />
      </motion.button>
    </motion.div>
  );
}

/** The back of the scene: the letter in handwriting on cream cut paper, the photos mounted, and the ending. */
function LetterSide({
  data,
  mode,
  palette,
  reduce,
  onEvent,
  onReact,
  onMakeOne,
  onReplay,
}: {
  data: TemplateProps<PaperHeartsFields>["data"];
  mode: TemplateProps["mode"];
  palette: Palette;
  reduce: boolean;
  onEvent?: TemplateProps["onEvent"];
  onReact?: () => void;
  onMakeOne?: () => void;
  onReplay?: () => void;
}) {
  const t = useGiftStrings(data.locale);
  const blocks = useMemo(() => parseRichText(data.message), [data.message]);
  const photos = data.photos.slice(0, 6);
  const tilts = useMemo(() => {
    const rand = mulberry32(hashString(`${data.senderName}|${data.recipientName}|hearts`));
    return photos.map((_, i) => (i % 2 ? 1 : -1) * (1.2 + rand() * 2.2));
  }, [data.senderName, data.recipientName, photos]);
  const endRef = useRef<HTMLDivElement>(null);
  const ended = useRef(false);
  useEffect(() => {
    const el = endRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !ended.current) {
          ended.current = true;
          onEvent?.({ type: "ended" });
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [onEvent]);

  const scallop = (at: "top" | "bottom"): CSSProperties => ({
    position: "absolute",
    left: 0,
    right: 0,
    [at]: "calc(-2.2*var(--k) + 1px)",
    height: "calc(2.2*var(--k))",
    background: `radial-gradient(circle at 50% ${at === "top" ? "100%" : "0%"}, ${PAPER.cream} calc(2.2*var(--k) - .5px), transparent calc(2.2*var(--k))) 0 0 / calc(4.4*var(--k)) 100% repeat-x`,
  });

  return (
    <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? 0.15 : 0.5 }}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: `color-mix(in srgb, ${palette.night} 45%, transparent)` }} />
      <div className="absolute inset-0 overflow-y-auto scrollbar-none">
      <motion.div
        className="relative mx-auto my-[max(8cqh,48px)] w-[min(90cqw,540px)]"
        style={{ filter: `drop-shadow(0 14px 22px ${palette.shadow}66)`, "--k": "min(1cqw, 5.4px)" } as CSSProperties}
        initial={reduce ? false : { y: 60, rotate: -2 }}
        animate={{ y: 0, rotate: -0.6 }}
        transition={{ type: "spring", stiffness: 90, damping: 16 }}
      >
        <div style={scallop("top")} />
        <div style={scallop("bottom")} />
        <div className="relative px-[min(7cqw,40px)] pt-[min(11cqw,56px)] pb-[min(9cqw,48px)]" style={{ backgroundColor: PAPER.cream, backgroundImage: PAPER_GRAIN, backgroundBlendMode: "multiply", color: INK }}>
          <span className="absolute left-1/2 top-[calc(-3.4*var(--k))] block h-[calc(8*var(--k))] w-[calc(9*var(--k))] -translate-x-1/2 rotate-[-8deg]">
            <PaperHeart seed="letter" scale={1} color={PAPER.hearts[0]} shadow={palette.shadow} unit="calc(.12*var(--k))" />
          </span>
          <MessageBody data={data} blocks={blocks} mode={mode} tone="light" face="hand" />

          {photos.length ? (
            <div className="mt-10 flex flex-col items-center gap-9">
              {photos.map((photo, i) => (
                <figure key={photo.url} className="relative w-[82%] bg-white p-[3.5%] pb-[4%] shadow-[0_8px_22px_rgba(60,30,25,.22)]" style={{ transform: `rotate(${tilts[i]}deg)` }}>
                  <span className="absolute left-1/2 top-[calc(-3.2*var(--k))] z-10 block h-[calc(6.4*var(--k))] w-[calc(7.2*var(--k))]" style={{ transform: `translateX(-50%) rotate(${-tilts[i] * 3}deg)` }}>
                    <PaperHeart seed={`photo-${i}`} scale={1} color={PAPER.hearts[i % 3 === 1 ? 1 : 0]} shadow={palette.shadow} unit="calc(.1*var(--k))" />
                  </span>
                  <img src={photo.url} alt={photo.alt ?? ""} className="aspect-[4/5] w-full object-cover" draggable={false} loading="lazy" />
                  {photo.caption ? (
                    <figcaption className="pt-[4%] text-center text-[clamp(1.15rem,5.4cqw,1.5rem)] leading-tight" style={{ fontFamily: HAND, color: INK }}>
                      {photo.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </div>
          ) : null}

          {data.countdown ? (
            <div className="mt-10 rounded-2xl border border-black/10 bg-white/60 p-5">
              <Countdown countdown={data.countdown} locale={data.locale} tone="light" />
            </div>
          ) : null}
          {data.surprise ? (
            <div className="mt-6 rounded-2xl border border-black/10 bg-white/60 p-5">
              <p className="mb-4 text-center text-[11px] tracking-[0.25em] uppercase opacity-55">{t("ps")}</p>
              <SurpriseReveal surprise={data.surprise} locale={data.locale} tone="light" onReveal={() => onEvent?.({ type: "surprise" })} />
            </div>
          ) : null}
          <div ref={endRef} className="pt-10">
            <EndScreen data={data} tone="light" onReact={onReact} onMakeOne={onMakeOne} onReplay={onReplay} />
          </div>
        </div>
      </motion.div>
      </div>
    </motion.div>
  );
}
