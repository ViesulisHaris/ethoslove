"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type MutableRefObject } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import type { GiftContribution } from "@/lib/gift/schema";
import { isolated } from "@/lib/group/bidi";
import type { TemplateProps } from "../types";
import { useGiftChrome } from "../_shared/gift-chrome";
import { useGiftAudio } from "../_shared/hooks/use-gift-audio";
import { useContainerSize } from "../_shared/hooks/use-container-size";
import { useBlowDetector } from "../_shared/hooks/use-blow-detector";
import { SoundToggle } from "../_shared/SoundToggle";
import { COVER_VARS } from "../_shared/cover-kit";
import { hashString, mulberry32 } from "../_shared/random";
import { buzz, prime } from "../_shared/synth";
import { NightPage, type NightTheme, type PhotoSlot } from "../_shared/night/NightPage";
import { playIgnite, playWhoosh } from "../_shared/night/sfx";
import { MUSIC_CEILING } from "../_shared/night/sound-math";
import { useTimers } from "../_shared/night/use-timers";
import { FRAME, src } from "./art-map";
import { BLOW_S, blowDelays, cakeNames, candlesFor, cardQuad, flameBox, flameHeight, fitTries, flickerOf, guessStep, MOST, nameScale, photoBox, photoShare, pickCandle, placeCard, stageOn, tipsFor, warmth, type CardPlace } from "./cake";
import { keep, keptKey, recall, tabStore } from "./kept";
import { quadBox, quadMatrix } from "./quad";
import { fieldsSchema, type CandleEachFields } from "./schema";

const S = {
  en: {
    touch: "touch a candle",
    count: "{n} of {total} lit",
    blowHint: "now blow them out",
    blowMic: "blow into your phone",
    blow: "blow",
    light: "light {name}’s candle",
    read: "read {name}’s wish",
    putDown: "put the card down",
    cardHint: "tap to put it down",
    happy: "Happy birthday, {name}",
    letter: "read {name}’s letter",
    back: "back to the cake",
    from: "a letter from {name}",
    photos: "by candlelight",
    photoOf: "{name}’s photo",
    cake: "A birthday cake with a candle for each of {n}",
  },
  es: {
    touch: "toca una vela",
    count: "{n} de {total} encendidas",
    blowHint: "ahora sopla las velas",
    blowMic: "sopla al teléfono",
    blow: "sopla",
    light: "encender la vela de {name}",
    read: "leer el deseo de {name}",
    putDown: "dejar la tarjeta",
    cardHint: "toca para dejarla",
    happy: "Feliz cumpleaños, {name}",
    letter: "leer la carta de {name}",
    back: "volver a la tarta",
    from: "una carta de {name}",
    photos: "a la luz de las velas",
    photoOf: "foto de {name}",
    cake: "Una tarta de cumpleaños con una vela para cada uno de {n}",
  },
};
type Copy = (typeof S)["en"];
/** The template's own lines, for whoever draws one of its pieces by itself (the unit tests do). */
export const COPY = S;

const fill = (line: string, vars: Record<string, string | number>) => line.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));

/** Warm off-white, the colour the candles make of paper; the room's dark; the ink on the card. */
const CANDLE_INK = "#F5E6CF";
const ROOM = "#0E0A08";
const INK = "#2B1D12";
/** The picture's height on this screen: the full width of a phone, or the full height of anything wider. */
const PIC_H = `min(100cqh, calc(100cqw * ${FRAME.h} / ${FRAME.w}))`;
const PIC_W = `calc(${PIC_H} * ${FRAME.w} / ${FRAME.h})`;
/** The words over the window end this far down the picture: above the highest flame. */
const WORDS_END = 0.37;

/** The time now, for what a tap is measured against (in an event, never while drawing). */
const clock = () => performance.now();

const pct = (n: number) => `${(n * 100).toFixed(3)}%`;

const KEYFRAMES = `
.ce-flare{animation:ce-flare .5s cubic-bezier(.2,.9,.3,1) both}
@keyframes ce-flare{0%{transform:scale(.25,.15);opacity:0}35%{transform:scale(1.2,1.45);opacity:1}100%{transform:none;opacity:1}}
.ce-flick{animation:ce-flick var(--ce-d) ease-in-out var(--ce-dl) infinite alternate}
@keyframes ce-flick{0%{transform:scale(1,1) skewX(0)}22%{transform:scale(.95,1.05) skewX(calc(1.6deg*var(--ce-s)))}48%{transform:scale(1.03,.94) skewX(calc(-1.2deg*var(--ce-s)))}74%{transform:scale(.97,1.06) skewX(calc(.8deg*var(--ce-s)))}100%{transform:scale(1.02,.97) skewX(0)}}
.ce-glow{animation:ce-glow var(--ce-d) ease-in-out var(--ce-dl) infinite alternate}
@keyframes ce-glow{0%{opacity:.85}30%{opacity:1}55%{opacity:.75}100%{opacity:.95}}
.ce-out{animation:ce-out .32s ease-in var(--ce-out) both}
@keyframes ce-out{to{transform:scale(.35,.08);opacity:0}}
.ce-candle{-webkit-tap-highlight-color:transparent}
@media (prefers-reduced-motion: reduce){.ce-flare,.ce-flick,.ce-glow{animation:none}.ce-out{animation-duration:.01s}}
`;

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<CandleEachFields>) {
  const reduce = !!useReducedMotion();
  const s = S[data.locale] ?? S.en;
  const preview = mode === "preview";
  const audio = useGiftAudio(data.music, !preview, MUSIC_CEILING);
  const fields = useMemo(() => {
    const parsed = fieldsSchema.safeParse(data.fields);
    return parsed.success ? parsed.data : fieldsSchema.parse({});
  }, [data.fields]);
  const line = fields.line.trim() || fill(s.happy, { name: isolated(data.recipientName) });

  // One candle a person: a card never holds more than the art has candles for; the rest of a cake under three are nobody's.
  const notes = useMemo(() => (data.contributions ?? []).slice(0, MOST), [data.contributions]);
  const people = notes.length;
  const count = candlesFor(people);
  const tips = tipsFor(count);
  const names = cakeNames(count);
  const noteKeys = useMemo(() => notes.map((n) => n.key), [notes]);

  const chrome = useGiftChrome();
  const remembers = mode === "live" && !!chrome.keepHref;
  const memory = useMemo(() => keptKey(`${data.recipientName}|${data.senderName}`, noteKeys), [data.recipientName, data.senderName, noteKeys]);
  const [restored] = useState(() => (remembers ? recall(tabStore(), memory, noteKeys) : null));
  /** The keys of the people whose candles burn: a key stays its note's own as the list changes round it. */
  const [litKeys, setLitKeys] = useState<string[]>(restored?.lit ?? []);
  const [blown, setBlown] = useState(restored?.blown ?? false);
  const [blowing, setBlowing] = useState(false);
  /** Whose card is held up. */
  const [open, setOpen] = useState<string | null>(null);
  /** The card in hand was opened from the keyboard. */
  const [keyed, setKeyed] = useState(false);
  const [letter, setLetter] = useState(false);
  const [run, setRun] = useState(0);
  /** Candles lit before this visit (kept for the tab): they burn already, with no flare. */
  const [steady, setSteady] = useState(() => new Set(restored?.lit ?? []));
  const { after, clear } = useTimers();

  const rootRef = useRef<HTMLDivElement>(null);
  const root = useContainerSize(rootRef);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const begun = useRef(false);
  const lastIgnite = useRef(0);
  const mutedRef = useRef(false);
  const eventRef = useRef(onEvent);
  const ear = useRef<(() => void) | null>(null);
  useEffect(() => {
    eventRef.current = onEvent;
    mutedRef.current = audio.muted;
  });
  useEffect(() => {
    if (remembers) keep(tabStore(), memory, { lit: litKeys.filter((k) => noteKeys.includes(k)), blown });
  }, [remembers, memory, litKeys, blown, noteKeys]);

  const litIndex = useMemo(() => new Set(notes.map((n, i) => (litKeys.includes(n.key) ? i : -1)).filter((i) => i >= 0)), [notes, litKeys]);
  const lit = preview ? people : litIndex.size;
  const allLit = people > 0 && lit === people;
  const inHand = open ? notes.find((n) => n.key === open) : undefined;
  const canBlow = allLit && !inHand && !blowing && !letter && !preview;
  const outAt = blowDelays(noteKeys, count);

  const begin = () => {
    if (begun.current) return;
    begun.current = true;
    prime();
    void audio.start();
    eventRef.current?.({ type: "started" });
    // the photos on the cards, fetched one after another now that someone is here to read them
    notes.forEach((n, i) => {
      if (n.photo) window.setTimeout(() => void (new Image().src = n.photo!.url), 200 + i * 120);
    });
  };

  const light = (i: number, byKey = false) => {
    const note = notes[i];
    if (!note || litKeys.includes(note.key)) return;
    begin();
    setKeyed(byKey);
    const next = [...litKeys, note.key];
    setLitKeys(next);
    setOpen(note.key);
    const now = clock();
    // a candle lit right after another is the same match: one flare's worth of sound, not two on top of each other
    if (now - lastIgnite.current > 320) playIgnite(mutedRef.current);
    lastIgnite.current = now;
    buzz(8);
    const burning = notes.filter((n) => next.includes(n.key)).length;
    eventRef.current?.({ type: "progress", pct: Math.round(8 + (62 * burning) / Math.max(1, people)) });
  };
  const readAgain = (i: number, byKey = false) => {
    const note = notes[i];
    if (!note) return;
    begin();
    setKeyed(byKey);
    setOpen(note.key);
  };
  const putDown = () => {
    if (!open) return;
    const was = open;
    // the keyboard's focus goes back to the candle it came from; a finger's tap leaves no ring anywhere
    const focusBack = keyed || !!rootRef.current?.querySelector("[data-wish-dialog]")?.contains(document.activeElement);
    setOpen(null);
    if (focusBack) window.requestAnimationFrame(() => buttons.current.get(was)?.focus({ preventScroll: true }));
    // the last card down: the candles are all burning, and the microphone is asked for now, from the tap itself
    if (allLit) ear.current?.();
  };

  const blowOut = () => {
    if (!canBlow) return;
    begin();
    playWhoosh(mutedRef.current, { ms: 700, peak: 0.3 });
    buzz(20);
    eventRef.current?.({ type: "progress", pct: 78 });
    const done = () => {
      setLitKeys([]);
      setBlown(true);
      setBlowing(false);
      setSteady(new Set<string>());
    };
    if (reduce) return done();
    setBlowing(true);
    after((BLOW_S + 0.4) * 1000, done);
  };

  /** A tap anywhere on the gift: a card in hand is put down; otherwise the candle it meant, if it meant one. */
  const tap = (e: ReactMouseEvent) => {
    if (preview || blowing || letter) return;
    if (open) return putDown();
    const host = rootRef.current?.getBoundingClientRect();
    if (!host || !people) return;
    const st = stageOn(host.width, host.height);
    const x = (e.clientX - host.left - st.left) / st.width;
    const y = (e.clientY - host.top - st.top) / st.height;
    const pick = pickCandle(tips, people, litIndex, x, y, st.width, st.height, count);
    if (!pick) return;
    if (pick.light) light(pick.index);
    else readAgain(pick.index);
  };

  // Escape puts the card down wherever the focus is in the gift.
  useEffect(() => {
    if (!open || preview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const host = rootRef.current;
      const active = document.activeElement;
      if (host && active && active !== document.body && !host.contains(active)) return;
      e.preventDefault();
      putDown();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const openLetter = () => {
    begin();
    setLetter(true);
    eventRef.current?.({ type: "progress", pct: 86 });
  };
  const replay = () => {
    clear();
    begun.current = false;
    setSteady(new Set<string>());
    setLitKeys([]);
    setBlown(false);
    setBlowing(false);
    setOpen(null);
    setLetter(false);
    setRun((r) => r + 1);
  };

  // (the editor's still: as many candles burn as there are notes so far, and the rest of a cake under three are dark)
  const heat = blowing ? 0 : warmth(lit, count);
  const glowing = allLit && !blowing;
  const titled = (blown || people === 0) && !preview && !inHand && !blowing && !allLit;
  const hint = preview || inHand || blowing || letter ? null : canBlow ? s.blowHint : people > 0 && lit === 0 && !blown ? s.touch : null;
  const countLine = !preview && people > 0 && lit > 0 && !blowing ? fill(s.count, { n: lit, total: people }) : null;
  const place: CardPlace | null = root.ready ? placeCard(root.width, root.height, count) : null;

  const gapSides = root.ready && stageOn(root.width, root.height).width < root.width - 2;
  const gapTop = root.ready && stageOn(root.width, root.height).top > 2;
  const edgeMask = gapSides
    ? "linear-gradient(to right, transparent 0, rgba(0,0,0,.3) 4%, rgba(0,0,0,.78) 8%, #000 12%, #000 88%, rgba(0,0,0,.78) 92%, rgba(0,0,0,.3) 96%, transparent 100%)"
    : gapTop
      ? "linear-gradient(to bottom, transparent 0, rgba(0,0,0,.55) 4%, #000 10%, #000 100%)"
      : undefined;
  const fade = reduce || preview ? undefined : "opacity .9s ease";
  const rootStyle = { ...COVER_VARS, background: ROOM, color: CANDLE_INK, fontFamily: "var(--gift-font-body)" } as CSSProperties;
  const centre = tips.length ? tips.reduce((a, t) => a + t[0], 0) / tips.length : 0.53;
  const highest = tips.length ? Math.min(...tips.map((t) => t[1])) : 0.45;

  return (
    <div ref={rootRef} className="absolute inset-0 overflow-hidden select-none" style={rootStyle} data-testid="candle-each" data-candles={count} data-lit={lit} data-blown={blown ? "" : undefined} onClick={tap}>
      <style>{KEYFRAMES}</style>
      {/* The handwriting is asked for as the gift opens: a font first asked for when the first card comes up drew that card's
          first frames in the fallback face (the film of 7 Dec 2026). */}
      <span aria-hidden="true" className="pointer-events-none absolute opacity-0" style={{ fontFamily: "var(--gift-font-hand)" }}>
        a
      </span>
      {/* The room past the picture's edges: the same picture, much bigger, blurred and dimmed, so no edge shows. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-[-12%]" style={{ filter: "blur(28px) brightness(.5) saturate(1.05)" }}>
          <img src={src(names.off)} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 22%" }} />
          <img src={src(names.on)} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 22%", opacity: heat, transition: fade }} />
        </div>
        <div className="absolute inset-0" style={{ background: "radial-gradient(80% 70% at 50% 60%, transparent 45%, rgba(8,5,3,.55))" }} />
        {gapSides ? (["left", "right"] as const).map((side) => <SideFill key={side} side={side} off={names.off} on={names.on} heat={heat} fade={fade} />) : null}
      </div>

      {/* The picture: always its full width, standing on the bottom of the screen; full height and centred on anything wider. */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2"
        style={{ height: PIC_H, aspectRatio: `${FRAME.w} / ${FRAME.h}`, maskImage: edgeMask, WebkitMaskImage: edgeMask }}
        role="img"
        aria-label={fill(s.cake, { n: people })}
        data-stage=""
      >
        <img src={src(names.off)} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 h-full w-full" data-cake="off" />
        <img src={src(names.on)} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 h-full w-full" style={{ opacity: heat, transition: blowing ? "opacity 1.1s ease .15s" : fade }} data-cake="on" />
        {/* every candle burning: the cake itself glows */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full"
          style={{
            left: pct(centre - 0.42),
            top: pct(highest - 0.13),
            width: pct(0.84),
            height: pct(0.84 * (FRAME.w / FRAME.h)),
            background: "radial-gradient(closest-side, rgba(255,196,120,.32), rgba(255,170,90,.12) 55%, transparent)",
            mixBlendMode: "screen",
            opacity: glowing ? 1 : 0,
            transition: reduce ? undefined : "opacity 1.4s ease",
          }}
          data-cake-glow={glowing ? "" : undefined}
        />
        {notes.map((n, i) => {
          if (i >= tips.length) return null;
          const burning = preview || litIndex.has(i);
          if (!burning) return null;
          return <Flame key={`${n.key}-${run}`} who={n.key} tip={tips[i]} count={count} still={preview || reduce} flare={!preview && !reduce && !steady.has(n.key)} out={blowing ? outAt[i] : null} />;
        })}
      </div>

      {/* One button a person, over their candle, in the order of the card: what the keyboard and a screen reader press. A finger's tap is the gift's own (above). */}
      {preview ? null : (
        <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2" style={{ height: PIC_H, aspectRatio: `${FRAME.w} / ${FRAME.h}` }} inert={!!inHand || letter || blowing} data-candles-keys="">
          {notes.map((n, i) => {
            if (i >= tips.length) return null;
            const [tx, ty] = tips[i];
            const on = litIndex.has(i);
            const fh = flameHeight(count);
            return (
              <button
                key={n.key}
                ref={(el) => {
                  if (el) buttons.current.set(n.key, el);
                  else buttons.current.delete(n.key);
                }}
                type="button"
                data-candle={i}
                data-lit={on ? "" : undefined}
                aria-label={fill(on ? s.read : s.light, { name: isolated(n.name) })}
                onClick={(e) => {
                  e.stopPropagation();
                  if (on) readAgain(i, e.detail === 0);
                  else light(i, e.detail === 0);
                }}
                className="ce-candle pointer-events-none absolute rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[rgba(245,230,207,.85)]"
                style={{ left: pct(tx - 0.018), top: pct(ty - fh * 1.15), width: pct(0.036), height: pct(fh * 1.15 + 0.11) }}
              />
            );
          })}
        </div>
      )}

      {/* The words, over the dark window: what to do, then the line once the candles are out, and the way to the letter. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center justify-center px-[calc(6*var(--u))] text-center" style={{ height: `calc(100cqh - ${PIC_H} * ${1 - WORDS_END})`, paddingTop: "calc(4*var(--u))", opacity: inHand || letter ? 0 : 1, transition: reduce ? undefined : "opacity .3s ease" }}>
        <AnimatePresence mode="wait">
          {titled ? (
            <Title key={`title-${run}`} line={line} reduce={reduce} />
          ) : hint ? (
            <motion.p
              key={hint}
              aria-live="polite"
              className="text-[max(13px,calc(3.4*var(--u)))] leading-none tracking-[0.28em]"
              style={{ color: "rgba(245,230,207,.86)", textShadow: "0 1px 10px rgba(0,0,0,.7)" }}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ delay: lit === 0 ? 0.8 : 0.2, duration: 0.7 }}
              data-hint=""
            >
              {hint}
            </motion.p>
          ) : null}
        </AnimatePresence>
        {canBlow ? <BlowControls key={`blow-${run}-${blown ? 1 : 0}`} s={s} listen={mode === "live"} armRef={ear} onBlow={blowOut} reduce={reduce} /> : null}
        {titled ? (
          <motion.button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openLetter();
            }}
            className="pointer-events-auto mt-[max(12px,calc(6*var(--u)))] rounded-full px-[max(18px,calc(5.5*var(--u)))] py-[max(9px,calc(2.4*var(--u)))] text-[max(13px,calc(3.3*var(--u)))] leading-none font-semibold tracking-[0.06em] outline-none focus-visible:ring-4 focus-visible:ring-white/70"
            style={{ background: "rgba(var(--gift-accent-rgb), .92)", color: "var(--gift-on-accent)", boxShadow: "0 calc(1*var(--u)) calc(5*var(--u)) rgba(0,0,0,.45)" }}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduce ? 0 : 1.6, duration: 0.9 }}
            data-read-letter=""
          >
            {fill(s.letter, { name: isolated(data.senderName) })}
          </motion.button>
        ) : null}
      </div>

      {/* A quiet count at the foot, on the table. */}
      <p
        aria-live="polite"
        className="pointer-events-none absolute inset-x-0 text-center leading-none tracking-[0.2em]"
        style={{ bottom: chrome.watermarked ? "calc(max(.75rem, env(safe-area-inset-bottom)) + 2.9rem)" : "max(14px, calc(3*var(--u)))", fontSize: "max(11px, calc(2.9*var(--u)))", color: "rgba(245,230,207,.62)", textShadow: "0 1px 8px rgba(0,0,0,.8)", opacity: countLine && !letter ? 1 : 0, transition: reduce ? undefined : "opacity .4s ease" }}
        data-count=""
      >
        {countLine ? (inHand ? `${countLine} · ${s.cardHint}` : countLine) : null}
      </p>

      <AnimatePresence>
        {inHand && place ? <WishCard key={`card-${inHand.key}`} note={inHand} place={place} s={s} reduce={reduce} heat={heat} focus={keyed} onClose={putDown} /> : null}
      </AnimatePresence>

      <AnimatePresence>
        {letter ? (
          <motion.div
            key={`letter-${run}`}
            className="absolute inset-0 z-30"
            style={{ background: `radial-gradient(90% 60% at 50% 100%, rgba(232,160,80,.16), transparent 60%), radial-gradient(120% 80% at 50% 0%, #22160e, ${ROOM} 70%)` }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.3 : 0.7, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <Letter data={data} mode={mode} line={line} s={s} still={preview || reduce} onBack={() => setLetter(false)} onEvent={onEvent} onReact={onReact} onMakeOne={onMakeOne} onReplay={preview ? undefined : replay} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {audio.hasMusic && !preview ? (
        <div onClick={(e) => e.stopPropagation()}>
          <SoundToggle audio={audio} locale={data.locale} />
        </div>
      ) : null}
    </div>
  );
}

/**
 * Past the picture's side on a wide screen: its own outer strip, mirrored, stretched out to the screen's edge and blurred,
 * so the window, the wall and the table go on at the same height instead of stopping. (rose-dome's, for two pictures.)
 */
function SideFill({ side, off, on, heat, fade }: { side: "left" | "right"; off: string; on: string; heat: number; fade?: string }) {
  const STRIP = 0.06;
  const mask = `linear-gradient(to ${side}, #000 28%, rgba(0,0,0,.6) 62%, transparent 96%)`;
  return (
    <div className="absolute bottom-0" style={{ [side]: 0, width: `calc(50% - ${PIC_W} / 2 + 80px)`, height: PIC_H, maskImage: mask, WebkitMaskImage: mask, maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat" }}>
      <div className="absolute inset-[-60px]" style={{ filter: "blur(30px) brightness(.62)", transform: "scaleX(-1)" }}>
        {[
          [off, 1],
          [on, heat],
        ].map(([name, opacity]) => (
          <div
            key={name as string}
            className="absolute inset-0"
            style={{ backgroundImage: `url(${src(name as string)})`, backgroundSize: `${100 / STRIP}% 100%`, backgroundPosition: side === "left" ? "0 0" : "100% 0", opacity: opacity as number, transition: fade }}
          />
        ))}
      </div>
    </div>
  );
}

/** One flame on its wick, the warm light round it, flickering its own way; a flare as it catches, a shrink as it goes out. */
function Flame({ who, tip, count, still, flare, out }: { who: string; tip: readonly [number, number]; count: number; still: boolean; flare: boolean; out: number | null }) {
  const { box, origin } = flameBox(tip, count);
  const f = flickerOf(who);
  const vars = { "--ce-d": `${f.duration}s`, "--ce-dl": `${f.delay}s`, "--ce-s": f.sway, "--ce-out": `${out ?? 0}s` } as CSSProperties;
  const fh = flameHeight(count);
  const glowH = fh * 3.6;
  const glowW = glowH * (FRAME.h / FRAME.w);
  const strength = Math.min(1, 0.55 * Math.sqrt(3 / count) + 0.25);
  const outer = out !== null ? "ce-out" : flare ? "ce-flare" : undefined;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={vars} data-flame={who}>
      <span
        className={`absolute rounded-full ${outer ?? ""}`}
        style={{ left: pct(tip[0] - glowW / 2), top: pct(tip[1] - fh * 0.3 - glowH / 2), width: pct(glowW), height: pct(glowH), mixBlendMode: "screen", transformOrigin: "50% 60%" }}
      >
        <span
          className={still ? "absolute inset-0 rounded-full" : "ce-glow absolute inset-0 rounded-full"}
          style={{ background: `radial-gradient(closest-side, rgba(255,206,140,${(0.5 * strength).toFixed(3)}), rgba(255,170,90,${(0.16 * strength).toFixed(3)}) 45%, transparent)` }}
        />
      </span>
      <span className={`absolute ${outer ?? ""}`} style={{ left: pct(box[0]), top: pct(box[1]), width: pct(box[2]), height: pct(box[3]), transformOrigin: `${pct(origin[0])} ${pct(origin[1])}` }}>
        <img
          src={src("flame")}
          alt=""
          draggable={false}
          className={still ? "absolute inset-0 h-full w-full" : "ce-flick absolute inset-0 h-full w-full"}
          style={{ mixBlendMode: "screen", transformOrigin: `${pct(origin[0])} ${pct(origin[1])}` }}
        />
      </span>
    </div>
  );
}

/** The breath: a button always, and on a real gift's page the microphone as well (never in a demo). Keyed by the replay, so "Watch again" hears again. */
function BlowControls({ s, listen, armRef, onBlow, reduce }: { s: Copy; listen: boolean; armRef: MutableRefObject<(() => void) | null>; onBlow: () => void; reduce: boolean }) {
  const blow = useBlowDetector({ enabled: listen, onBlow });
  const start = blow.start;
  useEffect(() => {
    armRef.current = listen ? () => void start() : null;
    return () => {
      armRef.current = null;
    };
  }, [armRef, listen, start]);
  const hearing = blow.state === "listening";
  return (
    <motion.div className="pointer-events-auto mt-[max(12px,calc(5*var(--u)))] flex flex-col items-center gap-[max(8px,calc(2.4*var(--u)))]" initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : 0.5, duration: 0.6 }}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onBlow();
        }}
        className="relative rounded-full px-[max(22px,calc(7*var(--u)))] py-[max(9px,calc(2.4*var(--u)))] text-[max(13px,calc(3.3*var(--u)))] leading-none font-semibold tracking-[0.12em] outline-none focus-visible:ring-4 focus-visible:ring-white/70"
        style={{ background: "rgba(var(--gift-accent-rgb), .92)", color: "var(--gift-on-accent)", boxShadow: "0 calc(1*var(--u)) calc(5*var(--u)) rgba(0,0,0,.45)" }}
        data-blow=""
      >
        {hearing ? <span aria-hidden="true" className="absolute inset-0 rounded-full border border-[rgba(245,230,207,.6)]" style={{ transform: `scale(${1 + blow.level * 0.5})`, opacity: 0.3 + blow.level * 0.6 }} /> : null}
        {s.blow}
      </button>
      {hearing ? (
        <p className="text-[max(11px,calc(2.8*var(--u)))] leading-none tracking-[0.2em]" style={{ color: "rgba(245,230,207,.7)" }}>
          {s.blowMic}
        </p>
      ) : null}
    </motion.div>
  );
}

/** The line once the candles are out, coming up slowly over the window, like the title of a film. */
function Title({ line, reduce }: { line: string; reduce: boolean }) {
  const long = [...line].length > 24;
  const shadow = "0 0 calc(4*var(--u)) rgba(0,0,0,.65), 0 calc(.4*var(--u)) calc(1.4*var(--u)) rgba(0,0,0,.55)";
  return (
    <motion.div className="flex w-full max-w-[min(92cqw,640px)] flex-col items-center" exit={{ opacity: 0 }} data-title="">
      <motion.h1
        dir="auto"
        className="line-clamp-3 leading-[1.12] text-balance [overflow-wrap:anywhere]"
        style={{ fontFamily: "var(--gift-font-display)", fontSize: long ? "max(22px, calc(7.4*var(--u)))" : "max(26px, calc(9.2*var(--u)))", color: CANDLE_INK, textShadow: shadow }}
        initial={reduce ? false : { opacity: 0, y: 14, filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ delay: reduce ? 0 : 0.5, duration: reduce ? 0.3 : 2.2, ease: [0.25, 0.1, 0.25, 1] }}
      >
        {line}
      </motion.h1>
    </motion.div>
  );
}

/**
 * One person's wish, held up over the cake on the card cut-out: their photo printed on it, their words in handwriting,
 * their name under them, all set onto the card's own surface (META.card.text) and inked into the paper. Every word on it
 * is someone else's: plain text, its own direction, wrapped anywhere, never a link. A tap on it, or anywhere, puts it down.
 */
export function WishCard({ note, place, s, reduce, heat = 1, focus = true, onClose }: { note: GiftContribution; place: CardPlace; s: Copy; reduce: boolean; /** How lit the room is, 0 to 1: the card is held in the candles' light. */ heat?: number; /** Opened from the keyboard: the focus comes to it. */ focus?: boolean; onClose: () => void }) {
  const veil = useRef<HTMLButtonElement>(null);
  // on its way down it is no longer in the way: the next tap, on the next candle, lands on the candle
  const here = useIsPresent();
  const inner = useRef<HTMLDivElement>(null);
  const quad = cardQuad(place.width, place.height);
  const box = quadBox(quad);
  const matrix = quadMatrix(quad, box.w, box.h);
  const pad = box.w * 0.04;
  const photo = note.photo ? photoBox(note.photo, box.w - 2 * pad, place.height * photoShare(note.note, place.height)) : null;
  const tries = fitTries(box.w, !!photo);
  const [step, setStep] = useState(() => Math.min(tries.length - 1, guessStep(note.note, !!photo)));
  const id = `ce-wish-${note.key}`;
  /** Held a little off straight, each its own way. */
  const tilt = +((mulberry32(hashString(note.key))() - 0.5) * 2.4).toFixed(2);

  useEffect(() => {
    if (focus) veil.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only as it comes up
  }, []);

  // The largest size at which the words, the name and the photo all stand inside the card's quad: tried largest first, measured.
  useLayoutEffect(() => {
    let alive = true;
    const measure = () => {
      const el = inner.current;
      if (!alive || !el) return;
      const set = (k: number) => {
        el.style.setProperty("--ce-fs", `${tries[k].size}px`);
        el.style.setProperty("--ce-ps", String(tries[k].photo));
      };
      let found = tries.length - 1;
      for (let k = 0; k < tries.length; k++) {
        set(k);
        const tall = el.scrollHeight <= box.h + 0.5;
        const wide = [...el.querySelectorAll<HTMLElement>("[dir=auto]")].every((t) => t.scrollWidth <= t.clientWidth + 1);
        if (tall && wide) {
          found = k;
          break;
        }
      }
      set(found);
      setStep(found);
    };
    measure();
    void document.fonts?.ready.then(measure);
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the tries are worked out from the box and the photo
  }, [note.note, note.name, box.w, box.h, pad, !!photo]);

  const at = tries[Math.min(step, tries.length - 1)];
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${id}-name`}
      aria-describedby={`${id}-words`}
      className="absolute inset-0 z-20"
      style={{ pointerEvents: here ? undefined : "none" }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.25 } }}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      data-wish-dialog=""
    >
      <button ref={veil} type="button" aria-label={s.putDown} className="absolute inset-0 cursor-pointer outline-none focus-visible:shadow-[inset_0_0_0_3px_rgba(245,230,207,.8)]" data-veil="" />
      <motion.div
        className="pointer-events-none absolute"
        style={{ left: place.left, top: place.top, width: place.width, height: place.height }}
        initial={reduce ? false : { opacity: 0, y: Math.min(28, place.height * 0.08), rotate: 0 }}
        animate={{ opacity: 1, y: 0, rotate: tilt }}
        transition={{ duration: reduce ? 0 : 0.45, ease: [0.2, 0.8, 0.3, 1] }}
        data-wish-card=""
      >
        <img src={src("card")} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 h-full w-full" style={{ filter: `brightness(${(0.7 + 0.22 * heat).toFixed(3)}) sepia(.2) drop-shadow(0 calc(1.2*var(--u)) calc(3*var(--u)) rgba(0,0,0,.55))` }} />
        {/* the candles are below it: its foot is in their light, its head a little in the dark */}
        <span
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: "linear-gradient(to bottom, rgba(150,96,50,.42), rgba(236,176,112,.3) 55%, rgba(255,200,130,.22))", mixBlendMode: "multiply", maskImage: `url(${src("card")})`, WebkitMaskImage: `url(${src("card")})`, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
        />
        <div className="absolute top-0 left-0" style={{ width: box.w, height: box.h, transform: matrix, transformOrigin: "0 0", mixBlendMode: "multiply", color: INK }} data-wish-text="">
          <div ref={inner} className="flex max-h-full w-full flex-col items-center justify-center" style={{ "--ce-fs": `${at.size}px`, "--ce-ps": at.photo, padding: pad, minHeight: "100%" } as CSSProperties}>
            {note.photo && photo ? (
              <img
                src={note.photo.url}
                alt={fill(s.photoOf, { name: note.name })}
                width={note.photo.width}
                height={note.photo.height}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="block shrink-0 object-cover"
                style={{ width: `calc(${photo.w.toFixed(2)}px * var(--ce-ps))`, height: `calc(${photo.h.toFixed(2)}px * var(--ce-ps))`, mixBlendMode: "multiply", filter: "sepia(.22) saturate(.85) contrast(.92) brightness(1.04)", marginBottom: "calc(var(--ce-fs) * .55)", background: "#e8dcc6" }}
                data-wish-photo=""
              />
            ) : null}
            <p id={`${id}-words`} dir="auto" className="m-0 w-full text-center [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-hand)", fontSize: "var(--ce-fs)", lineHeight: 1.18 }} data-wish-note="">
              {note.note}
            </p>
            <p id={`${id}-name`} dir="auto" className="m-0 w-full text-center [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-hand)", fontSize: `calc(var(--ce-fs) * ${nameScale(note.name)})`, lineHeight: 1.05, marginTop: "calc(var(--ce-fs) * .6)", opacity: 0.92 }} data-wish-name="">
              {note.name}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

const THEME: NightTheme = {
  card: "#1E140D",
  cardImage: "radial-gradient(120% 70% at 50% 100%, rgba(232,160,80,.09), transparent 60%)",
  ink: CANDLE_INK,
  soft: "rgba(232,190,130,.72)",
  accent: "#E7B877",
  edge: "rgba(232,190,130,.14)",
  dark: true,
  label: "rgba(232,190,130,.7)",
  face: "serif",
};

/** The sender's own letter, by the light of the cake: the words, the photos, the ending, and a way back to the candles. */
function Letter({
  data,
  mode,
  line,
  s,
  still,
  onBack,
  onEvent,
  onReact,
  onMakeOne,
  onReplay,
}: {
  data: TemplateProps<CandleEachFields>["data"];
  mode: TemplateProps["mode"];
  line: string;
  s: Copy;
  still: boolean;
  onBack: () => void;
  onEvent?: TemplateProps["onEvent"];
  onReact?: () => void;
  onMakeOne?: () => void;
  onReplay?: () => void;
}) {
  return (
    <NightPage
      data={data}
      mode={mode}
      theme={THEME}
      still={still}
      eyebrow={fill(s.from, { name: isolated(data.senderName) })}
      gallery={s.photos}
      hero={
        <div className="flex flex-col items-center gap-[calc(3*var(--u))] text-center">
          <button
            type="button"
            onClick={onBack}
            className="rounded-full px-[calc(4*var(--u))] py-[calc(1.8*var(--u))] text-[calc(2.9*var(--u))] leading-none tracking-[0.18em] outline-none focus-visible:ring-4 focus-visible:ring-white/60"
            style={{ color: "var(--gift-accent-soft)", boxShadow: "inset 0 0 0 1px rgba(var(--gift-accent-rgb), .55)" }}
            data-back=""
          >
            ← {s.back}
          </button>
          <p dir="auto" className="line-clamp-2 leading-[1.15] text-balance [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-display)", fontSize: "calc(6.4*var(--u))", color: CANDLE_INK }}>
            {line}
          </p>
        </div>
      }
      photo={(slot) => <CandlePhoto slot={slot} />}
      onEvent={onEvent}
      onReact={onReact}
      onMakeOne={onMakeOne}
      onReplay={onReplay}
    />
  );
}

function CandlePhoto({ slot }: { slot: PhotoSlot }) {
  const { photo, open } = slot;
  return (
    <figure className="m-0">
      <button type="button" onClick={open} aria-label={photo.alt || photo.caption || "photo"} className="block w-full cursor-zoom-in text-left outline-none focus-visible:ring-4 focus-visible:ring-white/60">
        <div className="relative overflow-hidden rounded-[calc(2*var(--u))]" style={{ boxShadow: "0 0 0 1px rgba(232,190,130,.16), 0 calc(5*var(--u)) calc(10*var(--u)) rgba(0,0,0,.6)" }}>
          <img src={photo.url} alt="" loading="lazy" draggable={false} className="block aspect-[4/5] w-full object-cover" style={{ filter: "saturate(.92) brightness(.96)" }} />
          <div aria-hidden="true" className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 100%, rgba(255,170,90,.22), transparent 60%), radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(10,5,2,.45))", mixBlendMode: "soft-light" }} />
        </div>
      </button>
      {photo.caption ? (
        <figcaption className="mt-[calc(2.4*var(--u))] text-center text-[calc(3.4*var(--u))] leading-snug italic" style={{ fontFamily: "var(--gift-font-display)", color: "rgba(245,230,207,.8)" }}>
          {photo.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
