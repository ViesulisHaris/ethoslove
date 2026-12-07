"use client";
/* eslint-disable @next/next/no-img-element */

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { GiftContribution } from "@/lib/gift/schema";
import { isolated } from "@/lib/group/bidi";
import type { TemplateProps } from "../types";
import { useGiftAudio } from "../_shared/hooks/use-gift-audio";
import { useContainerSize } from "../_shared/hooks/use-container-size";
import { useGiftChrome } from "../_shared/gift-chrome";
import { SoundToggle } from "../_shared/SoundToggle";
import { COVER_VARS } from "../_shared/cover-kit";
import { prime } from "../_shared/synth";
import { NightPage, type NightTheme, type PhotoSlot } from "../_shared/night/NightPage";
import { playRustle, playTink } from "../_shared/night/sfx";
import { MUSIC_CEILING } from "../_shared/night/sound-math";
import type { WishJarFields } from "./schema";
import { CUTOUTS, FRAME, src } from "./art-map";
import { matrix3dFor } from "./homography";
import { keep, keptKey, recall, tabStore } from "./kept";
import {
  CLOSE_MS,
  COVER_STEP,
  DROP,
  DROP_OVER_MOUTH,
  FILM_MS,
  FLAME,
  LAST_STEP,
  NOTE_SIZES,
  OPEN_CUES,
  RESTING,
  ROLL,
  ROLL_HIT,
  SETTLE_MS,
  SLOP,
  TEXT_H,
  TEXT_PX,
  TEXT_W,
  UNROLL,
  closing,
  closer,
  SHEET_TOP,
  follow,
  handOf,
  lag,
  nameSize,
  notesIn,
  noteStep,
  opening,
  paperFoot,
  photoBox,
  progressOf,
  pulledFrame,
  released,
  restFrame,
  revealTo,
  stepAt,
  stopStep,
  type Box,
  type FilmFrame,
  type Held,
} from "./scene";

const S = {
  en: {
    pull: "pull one out",
    pullButton: "pull out a note",
    putDown: "put it down",
    read: "{read} of {total} read",
    letter: "{name}’s letter",
    allRead: "that was all of them",
    refill: "put them back",
    back: "back to the jar",
    from: "a letter from {name}",
    photos: "by candlelight",
    photoOf: "a photo from {name}",
    note: "a note from {name}",
    jar: "A glass jar of rolled notes on a table, a candle beside it",
  },
  es: {
    pull: "saca una",
    pullButton: "sacar una nota",
    putDown: "déjala",
    read: "{read} de {total} leídas",
    letter: "la carta de {name}",
    allRead: "esas eran todas",
    refill: "volver a guardarlas",
    back: "volver al tarro",
    from: "una carta de {name}",
    photos: "a la luz de la vela",
    photoOf: "una foto de {name}",
    note: "una nota de {name}",
    jar: "Un tarro de cristal con notas enrolladas sobre una mesa, con una vela al lado",
  },
};
type Copy = (typeof S)["en"];
/** The template's own lines, for the tests. */
export const COPY = S;

const fill = (line: string, vars: Record<string, string | number>) =>
  line.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));

/** Warm off-white, the colour the candle makes of paper: our own small words. */
const CANDLE_INK = "#F5E6CF";
/** The ink the notes are written in, multiplied into the paper. */
const INK = "#2B1D12";
const ROOM = "#0E0A07";
/**
 * The paper as the candle lights it: the cut-outs are rendered under a cooler, brighter key than the jar picture, so the
 * open sheet is warmed and taken down a little to belong to the room. The ink is multiplied in above, so it darkens with it.
 */
const PAPER_LIGHT =
  "brightness(.84) sepia(.24) saturate(1.12) drop-shadow(0 6px 14px rgba(0,0,0,.45))";
/** The picture's height on this screen: the full width of a phone, or the full height of anything wider. */
const PIC_H = `min(100cqh, calc(100cqw * ${FRAME.h} / ${FRAME.w}))`;
/** The picture's width on this screen. */
const PIC_W = `calc(${PIC_H} * ${FRAME.w} / ${FRAME.h})`;
/** How long the open sheet takes to come and go with less motion. */
const FADE_MS = 320;

type Phase = "rest" | "drag" | "settle" | "opening" | "open" | "closing";

/** A box of the frame (fractions), as a style in the frame's own pixels. */
const px = (b: Box): CSSProperties => ({
  position: "absolute",
  left: b[0] * FRAME.w,
  top: b[1] * FRAME.h,
  width: b[2] * FRAME.w,
  height: b[3] * FRAME.h,
});

/** The stage's own width in layout pixels (an editor that scales its preview does not change it). */
function useStageWidth(ref: RefObject<HTMLDivElement | null>): number {
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setW(el.offsetWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

export function Template({
  data,
  mode,
  onEvent,
  onReact,
  onMakeOne,
}: TemplateProps<WishJarFields>) {
  const reduce = !!useReducedMotion();
  const s = S[data.locale] ?? S.en;
  const preview = mode === "preview";
  const audio = useGiftAudio(data.music, !preview, MUSIC_CEILING);
  const notes = useMemo(() => notesIn<GiftContribution>(data.contributions), [data.contributions]);
  const total = notes.length;

  const chrome = useGiftChrome();
  // Kept for the tab only on a real gift's page: the editor's "play from the start" means it, and a demo is a demo.
  const remembers = mode === "live" && !!chrome.keepHref;
  const memory = useMemo(
    () =>
      keptKey(
        data.recipientName,
        data.senderName,
        notes.map((n) => n.key),
      ),
    [data.recipientName, data.senderName, notes],
  );
  const [readKeys, setReadKeys] = useState<string[]>(() =>
    remembers
      ? recall(
          tabStore(),
          memory,
          notes.map((n) => n.key),
        )
      : [],
  );
  useEffect(() => {
    if (remembers) keep(tabStore(), memory, readKeys);
  }, [remembers, memory, readKeys]);

  const [phase, setPhase] = useState<Phase>("rest");
  /** The key of the note out of the jar, in the hand: a key, so it stays this note as the list changes round it. */
  const [outKey, setOutKey] = useState<string | null>(null);
  const [held, setHeldState] = useState<Held>(RESTING);
  const [film, setFilm] = useState(0);
  const [letter, setLetter] = useState(false);
  const [run, setRun] = useState(0);
  /** How far down its writing box the note in the hand reaches, once measured: the sheet unrolls only that far. */
  const [foot, setFoot] = useState<{ key: string; v: number } | null>(null);

  const heldRef = useRef<Held>(RESTING);
  const target = useRef<Held>(RESTING);
  const anim = useRef<number | null>(null);
  const drag = useRef<{
    id: number;
    x0: number;
    y0: number;
    moved: boolean;
    lastY: number;
    lastT: number;
    speed: number;
  } | null>(null);
  const swallowClick = useRef(false);
  const begun = useRef(false);
  const mutedRef = useRef(false);
  const eventRef = useRef(onEvent);
  const focusAfter = useRef<"roll" | "down" | null>(null);
  const rollButton = useRef<HTMLButtonElement>(null);
  const downButton = useRef<HTMLButtonElement>(null);
  const letterButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    eventRef.current = onEvent;
    mutedRef.current = audio.muted;
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const root = useContainerSize(rootRef);
  const stageW = useStageWidth(stageRef);
  const scale = stageW / FRAME.w;
  const stageH = (stageW * FRAME.h) / FRAME.w;
  const gapTop = root.ready && stageW > 0 && root.height - stageH > 2;
  const gapSides = root.ready && stageW > 0 && root.width - stageW > 2;

  const read = notes.filter((n) => readKeys.includes(n.key));
  const inHand = outKey ? notes.find((n) => n.key === outKey) : undefined;
  /** A note taken out of the editor's list while it was in the hand: the jar is simply at rest again. */
  const shown: Phase =
    outKey && !inHand && phase !== "rest" && phase !== "drag" && phase !== "settle"
      ? "rest"
      : phase;
  const unread = notes.filter(
    (n) => !readKeys.includes(n.key) && n.key !== (inHand ? outKey : null),
  );
  const inJar = unread.length;
  const next = unread[0];
  const done = total > 0 && inJar === 0 && !inHand;
  /** The step the sheet in the hand unrolls to: as far as its words need (the whole sheet until they are measured). */
  const end = inHand && foot?.key === inHand.key ? stopStep(foot.v) : LAST_STEP;
  const onFoot = useCallback((key: string, v: number) => {
    setFoot((f) => (f && f.key === key && Math.abs(f.v - v) < 1e-4 ? f : { key, v }));
  }, []);

  const stop = useCallback(() => {
    if (anim.current !== null) cancelAnimationFrame(anim.current);
    anim.current = null;
  }, []);
  useEffect(() => stop, [stop]);

  const setHeld = (h: Held) => {
    heldRef.current = h;
    setHeldState(h);
  };
  /** Runs `ms` of a film, drawing `t` from 0 to 1 each frame, then `after`. */
  const play = (ms: number, after: () => void) => {
    stop();
    const t0 = performance.now();
    setFilm(0);
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / Math.max(1, ms));
      setFilm(t);
      if (t < 1) anim.current = requestAnimationFrame(tick);
      else {
        anim.current = null;
        after();
      }
    };
    anim.current = requestAnimationFrame(tick);
  };

  const begin = () => {
    if (begun.current) return;
    begun.current = true;
    prime();
    void audio.start();
    eventRef.current?.({ type: "started" });
  };

  // The photo of the note that stands in the mouth, fetched while it waits, so it is there when the sheet opens.
  useEffect(() => {
    if (preview || !next?.photo?.url) return;
    const img = new Image();
    img.decoding = "async";
    img.src = next.photo.url;
  }, [preview, next?.photo?.url]);

  // The jar pictures either side of this one, decoded before they are needed: a swap never flashes.
  const keepAlive = useRef<Record<string, HTMLImageElement>>({});
  const neighbours = useMemo(
    () => [
      ...new Set([
        restFrame(inJar, total),
        pulledFrame(inJar, total),
        pulledFrame(inJar + 1, total),
        restFrame(inJar - 1, total),
      ]),
    ],
    [inJar, total],
  );
  useEffect(() => {
    if (preview) return;
    for (const name of [...neighbours, "roll", ...UNROLL]) {
      if (keepAlive.current[name]) continue;
      const img = new Image();
      img.decoding = "async";
      img.src = src(name);
      img.decode?.().catch(() => undefined);
      keepAlive.current[name] = img;
    }
  }, [preview, neighbours]);

  /* --- The pull --------------------------------------------------------------------------------- */

  const startOpening = (from: Held) => {
    if (!next) return;
    stop();
    begin();
    drag.current = null;
    setOutKey(next.key);
    setPhase("opening");
    playRustle(mutedRef.current, { delay: OPEN_CUES.leave.delay, ms: reduce ? 200 : 300 });
    if (!reduce) playRustle(mutedRef.current, OPEN_CUES.unroll);
    setHeld(from);
    play(reduce ? FADE_MS : FILM_MS, () => {
      setHeld(RESTING);
      focusAfter.current = "down";
      setPhase("open");
    });
  };

  const pull = () => {
    if (preview || shown !== "rest" || !next) return;
    startOpening(RESTING);
  };

  const follower = () => {
    stop();
    const tick = () => {
      setHeld(lag(heldRef.current, target.current));
      anim.current = requestAnimationFrame(tick);
    };
    anim.current = requestAnimationFrame(tick);
  };

  const settleBack = () => {
    stop();
    setPhase("settle");
    const from = heldRef.current;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / SETTLE_MS);
      const k = 1 - (1 - t) ** 2;
      setHeld({ x: from.x * (1 - k), y: from.y * (1 - k), rot: from.rot * (1 - k) });
      if (t < 1) anim.current = requestAnimationFrame(tick);
      else {
        anim.current = null;
        setHeld(RESTING);
        setPhase("rest");
        // the roll lands back among the others: a very quiet touch of glass
        playTink(mutedRef.current, 0, "walk", 0.22);
      }
    };
    anim.current = requestAnimationFrame(tick);
  };

  const onRollDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (shown !== "rest" || !next || e.button > 0) return;
    begin();
    // a click left over from an earlier drag (its button gone before the click came) must not swallow this press's
    swallowClick.current = false;
    drag.current = {
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      moved: false,
      lastY: e.clientY,
      lastT: performance.now(),
      speed: 0,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onRollMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < SLOP) return;
    const h = stageH || root.height || 1;
    const w = stageW || root.width || 1;
    const now = performance.now();
    const dt = Math.max(1, now - d.lastT);
    // upward speed in stage heights a second, smoothed over the last few moves
    d.speed = d.speed * 0.5 + (((d.lastY - e.clientY) / h) * 1000 * 0.5) / dt;
    d.lastY = e.clientY;
    d.lastT = now;
    target.current = follow((e.clientX - d.x0) / w, (e.clientY - d.y0) / h);
    if (!d.moved) {
      d.moved = true;
      setPhase("drag");
      follower();
    }
  };
  const onRollUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) return; // a tap: the click that follows pulls it out
    swallowClick.current = true;
    // judged by where the finger let go, not where the trailing roll had got to; it flies from where it is drawn
    const stale = performance.now() - d.lastT > 120;
    if (e.type !== "pointercancel" && released(target.current, stale ? 0 : d.speed) === "out")
      startOpening(heldRef.current);
    else settleBack();
  };
  const onRollClick = () => {
    if (swallowClick.current) {
      swallowClick.current = false;
      return;
    }
    pull();
  };

  /* --- Putting it down -------------------------------------------------------------------------- */

  const putDown = () => {
    if (shown !== "open" || !outKey) return;
    setPhase("closing");
    if (!reduce) playRustle(mutedRef.current, { ms: Math.round(CLOSE_MS * 0.5) });
    const key = outKey;
    play(reduce ? FADE_MS : CLOSE_MS, () => {
      setOutKey(null);
      setPhase("rest");
      focusAfter.current = "roll";
      setReadKeys((list) => {
        const nextList = list.includes(key) ? list : [...list, key];
        const count = notes.filter((n) => nextList.includes(n.key)).length;
        eventRef.current?.({ type: "progress", pct: progressOf(count, total) });
        return nextList;
      });
    });
  };

  const refill = () => {
    stop();
    setReadKeys([]);
    setOutKey(null);
    setPhase("rest");
    setHeld(RESTING);
    focusAfter.current = "roll";
    playRustle(mutedRef.current, { ms: 260 });
  };

  const openLetter = () => {
    begin();
    setLetter(true);
    eventRef.current?.({ type: "progress", pct: 70 });
  };
  const closeLetter = () => {
    setLetter(false);
    focusAfter.current = "roll";
  };

  const replay = () => {
    stop();
    drag.current = null;
    begun.current = false;
    setReadKeys([]);
    setOutKey(null);
    setHeld(RESTING);
    setPhase("rest");
    setLetter(false);
    setRun((r) => r + 1);
  };

  // Where the keyboard goes after a step: onto the sheet's "put it down", then back to the roll (or the letter, once the jar is empty).
  useEffect(() => {
    const want = focusAfter.current;
    if (!want || letter) return;
    focusAfter.current = null;
    const el = want === "down" ? downButton.current : (rollButton.current ?? letterButton.current);
    el?.focus({ preventScroll: true });
  });

  const putDownRef = useRef(putDown);
  useEffect(() => {
    putDownRef.current = putDown;
  });
  // Escape puts the sheet down, wherever the focus is in the gift (or lost on the page).
  useEffect(() => {
    if (preview || shown !== "open") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const active = document.activeElement;
      const host = rootRef.current;
      if (active && host && !host.contains(active) && active !== document.body) return;
      e.preventDefault();
      putDownRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [preview, shown]);

  /* --- What is drawn ---------------------------------------------------------------------------- */

  const frame: FilmFrame | null =
    shown === "opening"
      ? reduce
        ? { roll: null, sheet: { step: end, sx: 1, sy: 1, opacity: film }, veil: 0.55 * film }
        : opening(film, held, end)
      : shown === "open"
        ? opening(1, RESTING, end)
        : null;
  const closeFrame =
    shown === "closing"
      ? reduce
        ? {
            roll: null,
            sheet: { step: end, sx: 1, sy: 1, opacity: 1 - film },
            veil: 0.55 * (1 - film),
            drop: 0,
          }
        : closing(film, end)
      : null;
  const sheet = closeFrame ?? frame;
  /**
   * Whether the sheet hides the jar's mouth, so the next roll can stand up there unseen. A sheet that stops short of the
   * mouth never hides it: then the roll stands up only as the rolled-up sheet falls past it, or once it is gone.
   */
  const covered =
    !!sheet &&
    (shown === "opening"
      ? end >= COVER_STEP &&
        (reduce ? film >= 1 : !frame?.roll && (frame?.sheet.step ?? 0) >= COVER_STEP)
      : shown === "closing"
        ? end >= COVER_STEP || (!reduce && (closeFrame?.drop ?? 0) >= DROP_OVER_MOUTH)
        : end >= COVER_STEP);

  const jar = preview
    ? restFrame(total, total)
    : shown === "drag" || shown === "settle"
      ? pulledFrame(inJar, total)
      : (shown === "opening" || shown === "open" || shown === "closing") && !covered
        ? // the note in the hand is not counted in the jar, and its place in the mouth is still empty
          pulledFrame(inJar + 1, total)
        : restFrame(inJar, total);
  /** The roll in the hand, drawn as the cut-out: while it is dragged, while it drops back, and in the first of the flight. */
  const rollShown =
    !preview && (shown === "drag" || shown === "settle" || (shown === "opening" && !!frame?.roll));
  const veil = sheet?.veil ?? 0;
  const lit = !preview;
  const count = read.length + (inHand && (shown === "open" || shown === "opening") ? 1 : 0);
  const canLetter = !preview && (read.length > 0 || total === 0 || done);
  const atRest = shown === "rest" || shown === "drag" || shown === "settle";
  const hint = preview
    ? null
    : done
      ? s.allRead
      : next && read.length === 0 && atRest
        ? s.pull
        : null;

  const rootStyle = {
    ...COVER_VARS,
    background: ROOM,
    color: CANDLE_INK,
    fontFamily: "var(--gift-font-body)",
  } as CSSProperties;
  const edgeMask = gapSides
    ? "linear-gradient(to right, transparent 0, rgba(0,0,0,.3) 4%, rgba(0,0,0,.78) 8%, #000 12%, #000 88%, rgba(0,0,0,.78) 92%, rgba(0,0,0,.3) 96%, transparent 100%)"
    : gapTop
      ? "linear-gradient(to bottom, transparent 0, rgba(0,0,0,.55) 4%, #000 10%, #000 100%)"
      : undefined;
  /** On a screen wider than the picture, what goes with the open sheet stands beside it, not over its foot. */
  const beside = gapSides && root.width - stageW > 300;
  const letterLabel = fill(s.letter, { name: isolated(data.senderName) });

  return (
    <div
      ref={rootRef}
      className="absolute inset-0 overflow-hidden select-none"
      style={rootStyle}
      data-testid="wish-jar"
      data-phase={shown}
      data-in-jar={inJar}
      data-read={read.length}
      data-end={inHand ? end : undefined}
    >
      {/* The handwriting is asked for as the gift opens, not when the first note unrolls: on a slow line the first note
          would show its first moments in the fallback face. */}
      <span aria-hidden="true" className="pointer-events-none absolute opacity-0" style={{ fontFamily: "var(--gift-font-hand)" }}>
        a
      </span>
      {/* The room past the picture's edges: the same picture, much bigger, blurred and dimmed, so no edge shows. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-[-12%]"
          style={{ filter: "blur(28px) brightness(.5) saturate(1.05)" }}
        >
          <img
            src={src(jar)}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: "50% 60%" }}
          />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background: "radial-gradient(80% 70% at 50% 60%, transparent 45%, rgba(10,6,3,.55))",
          }}
        />
        {gapSides
          ? (["left", "right"] as const).map((side) => (
              <SideFill key={side} side={side} name={jar} />
            ))
          : null}
        <div className="absolute inset-0" style={{ background: "#080503", opacity: veil }} />
      </div>

      {/* The picture: always its full width, standing on the bottom of the screen; full height and centred on anything wider. */}
      <div
        ref={stageRef}
        className="absolute bottom-0 left-1/2 -translate-x-1/2"
        style={{ height: PIC_H, aspectRatio: `${FRAME.w} / ${FRAME.h}` }}
      >
        <div
          className="absolute top-0 left-0"
          style={{
            width: FRAME.w,
            height: FRAME.h,
            transformOrigin: "0 0",
            transform: `scale(${scale || 0.0001})`,
            opacity: stageW ? 1 : 0,
            transition: "opacity .4s ease",
          }}
        >
          {/* The room and the jar, its edges softened into the side fill; the sheet in the hand is in front of it, unsoftened. */}
          <div
            className="absolute inset-0"
            style={{ maskImage: edgeMask, WebkitMaskImage: edgeMask }}
            role="img"
            aria-label={s.jar}
          >
            {/* The jar pictures this one and its neighbours, stacked; only the one that fits how many notes are left shows. */}
            {(preview ? [jar] : [...new Set([jar, ...neighbours])]).map((name) => (
              <img
                key={name}
                src={src(name)}
                alt=""
                aria-hidden="true"
                draggable={false}
                decoding="async"
                className="absolute inset-0 h-full w-full"
                style={{ visibility: name === jar ? "visible" : "hidden" }}
                data-jar={name === jar ? name : undefined}
              />
            ))}

            <Flicker still={reduce || !lit} />
            {hint && next && atRest && !preview ? (
              <Breath at={[ROLL[0] + ROLL[2] / 2, ROLL[1] + ROLL[3] * 0.4]} still={reduce} />
            ) : null}

            {rollShown ? <Roll held={held} film={shown === "opening" ? frame : null} /> : null}

            <div
              className="pointer-events-none absolute inset-0"
              style={{ background: "#080503", opacity: veil }}
            />
          </div>

          {sheet && inHand ? (
            <Sheet
              key={`sheet-${inHand.key}`}
              note={inHand}
              frame={sheet}
              drop={closeFrame?.drop ?? 0}
              s={s}
              still={reduce}
              stageH={stageH}
              end={end}
              onFoot={onFoot}
            />
          ) : null}

          {!preview && atRest && next ? (
            <button
              ref={rollButton}
              type="button"
              aria-label={s.pullButton}
              onClick={onRollClick}
              onPointerDown={onRollDown}
              onPointerMove={onRollMove}
              onPointerUp={onRollUp}
              onPointerCancel={onRollUp}
              className="absolute cursor-grab rounded-[40%] outline-none focus-visible:ring-[5px] focus-visible:ring-[rgba(245,230,207,.75)] active:cursor-grabbing"
              style={{
                ...px(ROLL_HIT),
                touchAction: "none",
                WebkitTapHighlightColor: "transparent",
              }}
              data-testid="wish-roll"
            />
          ) : null}
        </div>
      </div>

      {/* Our own few words, over the dark window above the jar: the hint, the count, the letter, and once it is empty, putting them back. */}
      {!preview ? (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center justify-center gap-[max(10px,calc(3*var(--u)))] px-[calc(6*var(--u))] text-center"
          style={{
            height: `calc(100cqh - ${PIC_H} * 0.58)`,
            paddingTop: "calc(6*var(--u))",
            opacity: atRest ? 1 : 0,
            transition: "opacity .35s ease",
            visibility: atRest ? "visible" : "hidden",
          }}
          inert={!atRest}
          data-testid="wish-top"
        >
          <AnimatePresence mode="wait">
            {hint ? (
              <motion.p
                key={hint}
                aria-live="polite"
                className="text-[max(13px,calc(3.4*var(--u)))] leading-tight tracking-[0.26em]"
                style={{ color: "rgba(245,230,207,.86)", textShadow: "0 1px 10px rgba(0,0,0,.75)" }}
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ delay: reduce ? 0 : 0.5, duration: 0.7 }}
                data-testid="wish-hint"
              >
                {hint}
              </motion.p>
            ) : null}
          </AnimatePresence>
          {total > 0 && read.length > 0 ? (
            <p
              className="text-[max(11px,calc(2.8*var(--u)))] leading-none tracking-[0.2em]"
              style={{ color: "rgba(245,230,207,.62)", textShadow: "0 1px 8px rgba(0,0,0,.7)" }}
              data-testid="wish-count"
            >
              {fill(s.read, { read: read.length, total })}
            </p>
          ) : null}
          {canLetter || done ? (
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-[max(8px,calc(2.4*var(--u)))]">
              {canLetter ? (
                <button
                  ref={letterButton}
                  type="button"
                  onClick={openLetter}
                  className={QUIET}
                  style={{
                    color: CANDLE_INK,
                    boxShadow: "inset 0 0 0 1px rgba(245,230,207,.38)",
                    background: "rgba(14,10,7,.35)",
                  }}
                  data-testid="wish-letter"
                >
                  <span dir="auto">{letterLabel}</span>
                </button>
              ) : null}
              {done ? (
                <button
                  type="button"
                  onClick={refill}
                  className={QUIET}
                  style={{
                    color: "rgba(245,230,207,.8)",
                    boxShadow: "inset 0 0 0 1px rgba(245,230,207,.22)",
                  }}
                  data-testid="wish-refill"
                >
                  {s.refill}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* The sheet in the hand: a touch on it or round it puts it down, and so does the button under it. */}
      {!preview && shown === "open" ? (
        <div
          className="absolute inset-0 z-10 cursor-pointer"
          onClick={putDown}
          data-testid="wish-veil"
        />
      ) : null}
      {!preview && inHand && (shown === "open" || shown === "opening") ? (
        <div
          className={`pointer-events-none absolute z-20 flex items-center justify-center gap-[max(10px,calc(3*var(--u)))] ${beside ? "flex-col" : "inset-x-0 bottom-0"}`}
          style={
            beside
              ? { left: `calc(50% + ${PIC_W} / 2)`, right: 0, top: 0, bottom: 0 }
              : {
                  height: `max(56px, calc(${PIC_H} * 0.125))`,
                  paddingBottom: "env(safe-area-inset-bottom)",
                }
          }
        >
          <p
            className="text-[max(11px,calc(2.8*var(--u)))] leading-none tracking-[0.2em]"
            style={{ color: "rgba(245,230,207,.62)", textShadow: "0 1px 8px rgba(0,0,0,.7)" }}
            data-testid="wish-count-open"
          >
            {fill(s.read, { read: count, total })}
          </p>
          <button
            ref={downButton}
            type="button"
            onClick={putDown}
            disabled={shown !== "open"}
            className={`${QUIET} pointer-events-auto`}
            style={{
              color: CANDLE_INK,
              boxShadow: "inset 0 0 0 1px rgba(245,230,207,.38)",
              background: "rgba(14,10,7,.4)",
              opacity: shown === "open" ? 1 : 0,
              transition: "opacity .3s ease",
            }}
            data-testid="wish-down"
          >
            {s.putDown}
          </button>
        </div>
      ) : null}

      <AnimatePresence>
        {letter && !preview ? (
          <motion.div
            key={`letter-${run}`}
            className="absolute inset-0 z-30"
            style={{
              background: `radial-gradient(90% 60% at 12% 100%, rgba(232,160,80,.16), transparent 60%), radial-gradient(120% 80% at 50% 0%, #22160e, ${ROOM} 70%)`,
            }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.25 : 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <Letter
              data={data}
              mode={mode}
              s={s}
              still={reduce}
              onBack={closeLetter}
              onEvent={onEvent}
              onReact={onReact}
              onMakeOne={onMakeOne}
              onReplay={replay}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {!preview ? <SoundToggle audio={audio} locale={data.locale} /> : null}
    </div>
  );
}

/** Our quiet buttons: small, candle-coloured, round. */
const QUIET =
  "rounded-full px-[max(14px,calc(4.4*var(--u)))] py-[max(9px,calc(2.2*var(--u)))] text-[max(12px,calc(3.1*var(--u)))] leading-none tracking-[0.12em] outline-none backdrop-blur-[2px] focus-visible:ring-[3px] focus-visible:ring-[rgba(245,230,207,.85)] [overflow-wrap:anywhere]";

/** How much of the picture's outer edge is stretched out to the side on a wide screen. */
const STRIP = 0.06;

/**
 * Past the picture's side on a wide screen: its own outer strip, mirrored, stretched out to the screen's edge and blurred,
 * so the window, the wall and the table go on at the same height instead of stopping (as rose-dome's).
 */
function SideFill({ side, name }: { side: "left" | "right"; name: string }) {
  const fade = `linear-gradient(to ${side}, #000 28%, rgba(0,0,0,.6) 62%, transparent 96%)`;
  return (
    <div
      className="absolute bottom-0"
      style={{
        [side]: 0,
        width: `calc(50% - ${PIC_W} / 2 + 80px)`,
        height: PIC_H,
        maskImage: fade,
        WebkitMaskImage: fade,
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
      }}
    >
      <div
        className="absolute inset-[-60px]"
        style={{
          filter: side === "right" ? "blur(26px) brightness(.72)" : "blur(24px) brightness(.9)",
          transform: "scaleX(-1)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${src(name)})`,
            backgroundSize: `${100 / STRIP}% 100%`,
            backgroundPosition: side === "left" ? "0 0" : "100% 0",
          }}
        />
      </div>
    </div>
  );
}

/** The candle's light, breathing as a flame does: light over the picture's own flame, nothing more. */
function Flicker({ still }: { still: boolean }) {
  const size = 0.62 * FRAME.w;
  const style: CSSProperties = {
    left: FLAME[0] * FRAME.w - size / 2,
    top: FLAME[1] * FRAME.h - size / 2,
    width: size,
    height: size,
    background:
      "radial-gradient(circle, rgba(255,196,120,.30), rgba(255,170,90,.12) 38%, transparent 68%)",
    mixBlendMode: "screen",
  };
  if (still)
    return (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full"
        style={{ ...style, opacity: 0.75 }}
      />
    );
  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute rounded-full"
      style={style}
      animate={{
        opacity: [0.7, 0.95, 0.78, 1, 0.72, 0.9, 0.7],
        scale: [1, 1.03, 0.99, 1.04, 1, 1.02, 1],
      }}
      transition={{
        duration: 3.1,
        repeat: Infinity,
        ease: "easeInOut",
        times: [0, 0.12, 0.27, 0.45, 0.62, 0.81, 1],
      }}
    />
  );
}

/** Where to touch: a faint warm light over the standing roll, breathing. */
function Breath({ at, still }: { at: readonly [number, number]; still: boolean }) {
  const size = 0.34 * FRAME.w;
  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute rounded-full"
      style={{
        left: at[0] * FRAME.w - size / 2,
        top: at[1] * FRAME.h - size / 2,
        width: size,
        height: size,
        background:
          "radial-gradient(circle, rgba(255,214,160,.2), rgba(255,214,160,.07) 45%, transparent 70%)",
        mixBlendMode: "screen",
      }}
      initial={{ opacity: 0 }}
      animate={still ? { opacity: 0.8 } : { opacity: [0.2, 0.85, 0.2] }}
      transition={
        still
          ? { duration: 0.5 }
          : { duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.8 }
      }
    />
  );
}

/** The roll in the hand, as its cut-out: following a finger, dropping back, or flying up to be opened. */
function Roll({ held, film }: { held: Held; film: FilmFrame | null }) {
  const r = film?.roll;
  const transform = r
    ? `translate(${(r.dx * FRAME.w).toFixed(2)}px, ${(r.dy * FRAME.h).toFixed(2)}px) rotate(${r.rot.toFixed(2)}deg) scale(${r.scale.toFixed(4)})`
    : `translate(${(held.x * FRAME.w).toFixed(2)}px, ${(held.y * FRAME.h).toFixed(2)}px) rotate(${held.rot.toFixed(2)}deg)`;
  return (
    <img
      src={src("roll")}
      alt=""
      aria-hidden="true"
      draggable={false}
      className="pointer-events-none absolute max-w-none"
      style={{
        ...px(ROLL),
        transform,
        transformOrigin: r ? "50% 50%" : "50% 72%",
        opacity: r ? r.opacity : 1,
      }}
      data-testid="wish-roll-cut"
    />
  );
}

/**
 * The note in the hand: the sheet's cut-outs, from the roll lying across the top to the open sheet, and on it the person's
 * words, their name and their photo, set into the paper by the quad the render gave, revealed from the top as it unrolls.
 */
function Sheet({
  note,
  frame,
  drop,
  s,
  still,
  stageH,
  end,
  onFoot,
}: {
  note: GiftContribution;
  frame: FilmFrame;
  drop: number;
  s: Copy;
  still: boolean;
  stageH: number;
  /** the step this sheet unrolls to */
  end: number;
  onFoot: (key: string, v: number) => void;
}) {
  const { step, sx, sy, opacity } = frame.sheet;
  const near = closer(stageH, step, end);
  const moved = [
    drop ? `translateY(${(drop * DROP * FRAME.h).toFixed(1)}px)` : "",
    near.k > 1
      ? `translateY(${(-near.lift * FRAME.h).toFixed(1)}px) scale(${near.k.toFixed(4)})`
      : "",
  ]
    .join(" ")
    .trim();
  const k0 = stepAt(step);
  const first = CUTOUTS[UNROLL[0]];
  const origin = first
    ? `${(first[0] + first[2] / 2) * FRAME.w}px ${(first[1] + first[3] / 2) * FRAME.h}px`
    : "50% 8%";
  // the words show down to the roll of the picture that is drawn, never ahead of it
  const reveal = Math.min(1, revealTo(k0)) * FRAME.h;
  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        opacity,
        transform: moved || undefined,
        transformOrigin: `50% ${(SHEET_TOP * 100).toFixed(3)}%`,
      }}
      data-testid="wish-sheet"
      data-step={step.toFixed(2)}
    >
      <div
        className="absolute inset-0"
        style={{
          transform: sx !== 1 || sy !== 1 ? `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})` : undefined,
          transformOrigin: origin,
        }}
      >
        {UNROLL.map((name, k) => {
          const box = CUTOUTS[name];
          if (!box) return null;
          const on = k === k0;
          return (
            <img
              key={name}
              src={src(name)}
              alt=""
              aria-hidden="true"
              draggable={false}
              decoding="async"
              className="absolute max-w-none"
              style={{
                ...px(box),
                visibility: on ? "visible" : "hidden",
                filter: PAPER_LIGHT,
              }}
              data-sheet={on && k === end ? "open" : undefined}
              data-foot={on && k === end ? paperFoot(k).toFixed(4) : undefined}
            />
          );
        })}
      </div>
      {/* the words, multiplied into the paper, shown only above the roll as it unrolls */}
      <div
        className="absolute inset-0"
        style={{
          clipPath: still
            ? undefined
            : `inset(0 0 ${Math.max(0, FRAME.h - reveal).toFixed(1)}px 0)`,
          mixBlendMode: "multiply",
        }}
      >
        <Words note={note} s={s} onFoot={onFoot} />
      </div>
    </div>
  );
}

/** A person's note, photo and name, in a box the size of the writing area, laid onto its quad. */
export function Words({
  note,
  s,
  onFoot,
}: {
  note: GiftContribution;
  s: Copy;
  /** told how far down the writing box the note, its photo and its name reach (0…1), once they fit */
  onFoot?: (key: string, v: number) => void;
}) {
  const hand = useMemo(() => handOf(note.key), [note.key]);
  const length = [...note.note].length;
  const first = noteStep(length, !!note.photo);
  const [fit, setFit] = useState({ key: note.key, step: first });
  const step = fit.key === note.key ? fit.step : first;
  const box = useRef<HTMLDivElement>(null);
  // Smaller in steps until the words, the name and the photo are all inside the writing area: never clipped, never off the paper.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    let id = 0;
    const measure = () => {
      // measured from the pieces' own boxes: a leaning line's corners are not overflow
      const kids = [...el.children] as HTMLElement[];
      const used = kids.reduce((sum, k) => {
        const cs = getComputedStyle(k);
        return sum + k.offsetHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom);
      }, 0);
      const cs = getComputedStyle(el);
      const room = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const wide = kids.some((k) => k.scrollWidth > k.clientWidth + 1);
      if ((used > room + 0.5 || wide) && step < NOTE_SIZES.length - 1) {
        setFit({ key: note.key, step: step + 1 });
        return;
      }
      // it fits: say how far down the box it reaches, so the sheet unrolls only that far
      const h = el.clientHeight;
      if (h > 0) onFoot?.(note.key, Math.min(1, (parseFloat(cs.paddingTop) + used) / h));
    };
    id = requestAnimationFrame(measure);
    // the handwriting face can arrive after the first measure and set the lines anew
    let live = true;
    document.fonts?.ready.then(() => {
      if (live) id = requestAnimationFrame(measure);
    });
    return () => {
      live = false;
      cancelAnimationFrame(id);
    };
  }, [note.key, step, onFoot]);
  const size = NOTE_SIZES[step] * FRAME.w * hand.size;
  const signed = [...note.name].length;
  const pb = note.photo ? photoBox(note.photo.width, note.photo.height) : null;
  const shrink = step > first ? Math.max(0.7, 1 - (step - first) * 0.08) : 1;
  return (
    <div
      ref={box}
      className="absolute top-0 left-0 flex flex-col items-stretch justify-start"
      style={{
        width: TEXT_W,
        height: TEXT_H,
        transformOrigin: "0 0",
        transform: matrix3dFor(TEXT_W, TEXT_H, TEXT_PX),
        color: INK,
        padding: `${(TEXT_H * 0.05).toFixed(1)}px ${(TEXT_W * 0.02).toFixed(1)}px ${(TEXT_H * 0.015).toFixed(1)}px`,
      }}
      data-testid="wish-words"
    >
      {note.photo && pb ? (
        <img
          src={note.photo.url}
          alt={fill(s.photoOf, { name: isolated(note.name) })}
          width={note.photo.width}
          height={note.photo.height}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="mx-auto block max-w-full shrink-0 object-cover"
          style={{
            width: pb.w * shrink,
            height: pb.h * shrink,
            marginBottom: size * 0.55,
            filter: "sepia(.22) saturate(.82) contrast(.94) brightness(1.03)",
            opacity: 0.93,
          }}
          data-testid="wish-photo"
        />
      ) : null}
      <p
        dir="auto"
        className="m-0 [overflow-wrap:anywhere]"
        style={{
          fontFamily: "var(--gift-font-hand)",
          fontSize: size,
          lineHeight: 1.26,
          rotate: `${hand.rot.toFixed(2)}deg`,
          textAlign: "start",
        }}
        data-testid="wish-note"
      >
        {note.note}
      </p>
      <p
        dir="auto"
        className="m-0 self-end text-right [overflow-wrap:anywhere]"
        style={{
          fontFamily: "var(--gift-font-hand)",
          fontSize: nameSize(size, signed),
          lineHeight: 1.1,
          marginTop: size * 0.5,
          maxWidth: "100%",
          rotate: `${hand.nameRot.toFixed(2)}deg`,
        }}
        data-testid="wish-name"
      >
        {note.name}
      </p>
    </div>
  );
}

const THEME: NightTheme = {
  card: "#1E140D",
  cardImage: "radial-gradient(120% 70% at 0% 100%, rgba(232,160,80,.09), transparent 60%)",
  ink: CANDLE_INK,
  soft: "rgba(232,190,130,.72)",
  accent: "#E7B877",
  edge: "rgba(232,190,130,.14)",
  dark: true,
  label: "rgba(232,190,130,.7)",
  face: "serif",
};

/** The sender's own letter, by candlelight: the words, the photos, the ending, and a way back to the jar. */
function Letter({
  data,
  mode,
  s,
  still,
  onBack,
  onEvent,
  onReact,
  onMakeOne,
  onReplay,
}: {
  data: TemplateProps<WishJarFields>["data"];
  mode: TemplateProps["mode"];
  s: Copy;
  still: boolean;
  onBack: () => void;
  onEvent?: TemplateProps["onEvent"];
  onReact?: () => void;
  onMakeOne?: () => void;
  onReplay?: () => void;
}) {
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    back.current?.focus({ preventScroll: true });
  }, []);
  const title = data.title?.trim();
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
            ref={back}
            type="button"
            onClick={onBack}
            className="rounded-full px-[calc(4*var(--u))] py-[calc(1.8*var(--u))] text-[calc(2.9*var(--u))] leading-none tracking-[0.18em] outline-none focus-visible:ring-4 focus-visible:ring-white/60"
            style={{
              color: "var(--gift-accent-soft)",
              boxShadow: "inset 0 0 0 1px rgba(var(--gift-accent-rgb), .55)",
            }}
            data-testid="wish-back"
          >
            ← {s.back}
          </button>
          {title ? (
            <p
              dir="auto"
              className="line-clamp-2 leading-[1.15] text-balance [overflow-wrap:anywhere]"
              style={{
                fontFamily: "var(--gift-font-display)",
                fontSize: "calc(6.4*var(--u))",
                color: CANDLE_INK,
              }}
            >
              {title}
            </p>
          ) : null}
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
      <button
        type="button"
        onClick={open}
        aria-label={photo.alt || photo.caption || "photo"}
        className="block w-full cursor-zoom-in text-left outline-none focus-visible:ring-4 focus-visible:ring-white/60"
      >
        <div
          className="relative overflow-hidden rounded-[calc(2*var(--u))]"
          style={{
            boxShadow:
              "0 0 0 1px rgba(232,190,130,.16), 0 calc(5*var(--u)) calc(10*var(--u)) rgba(0,0,0,.6)",
          }}
        >
          <img
            src={photo.url}
            alt=""
            loading="lazy"
            draggable={false}
            className="block aspect-[4/5] w-full object-cover"
            style={{ filter: "saturate(.92) brightness(.96)" }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 20% 100%, rgba(255,170,90,.22), transparent 60%), radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(10,5,2,.45))",
              mixBlendMode: "soft-light",
            }}
          />
        </div>
      </button>
      {photo.caption ? (
        <figcaption
          className="mt-[calc(2.4*var(--u))] text-center text-[calc(3.4*var(--u))] leading-snug italic"
          style={{ fontFamily: "var(--gift-font-display)", color: "rgba(245,230,207,.8)" }}
        >
          {photo.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
