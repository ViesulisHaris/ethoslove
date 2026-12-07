"use client";
/* eslint-disable @next/next/no-img-element */

import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { isolated } from "@/lib/group/bidi";
import type { TemplateProps } from "../types";
import { useGiftAudio } from "../_shared/hooks/use-gift-audio";
import { useContainerSize } from "../_shared/hooks/use-container-size";
import { useGiftChrome } from "../_shared/gift-chrome";
import { SoundToggle } from "../_shared/SoundToggle";
import { COVER_VARS } from "../_shared/cover-kit";
import { NightPage, type NightTheme, type PhotoSlot } from "../_shared/night/NightPage";
import { playRustle } from "../_shared/night/sfx";
import { MUSIC_CEILING } from "../_shared/night/sound-math";
import { useTimers } from "../_shared/night/use-timers";
import { FRAME, FRAMES, META, src } from "./art-map";
import {
  LEAN,
  LEAN_MS,
  OPEN,
  TURN_END,
  TURN_MS,
  dragTo,
  framePair,
  leafAt,
  leafInk,
  pageQuad,
  quadBetween,
  readPicture,
  rustleCue,
  settleEase,
  settleMs,
  settleTo,
  turnEase,
  turnPair,
  turnPictures,
  underShade,
  type Quad,
} from "./geometry";
import { keep, keptKey, recall, tabStore } from "./kept";
import { OnLeaf, OnPage, PageInk, PagePhoto, UnderLeaf, type PageWords } from "./Page";
import { counted, hasPhoto, pagesOf, previewPage, type BookPage } from "./pages";
import type { SignedBookFields } from "./schema";

const S = {
  en: {
    open: "open the book",
    openLabel: "Open the book",
    drag: "drag the page to turn it",
    next: "next page",
    prev: "previous page",
    count: "{n} of {total}",
    for: "for {name}",
    signed: "signed by {n} people",
    signedOne: "signed by 1 person",
    more: "and one more,",
    from: "from {name}",
    read: "read the letter",
    letterFrom: "a letter from {name}",
    back: "back to the book",
    startOver: "start from the beginning",
    photoOf: "{name}’s photo",
    photos: "by candlelight",
    book: "A book everyone signed",
  },
  es: {
    open: "abre el libro",
    openLabel: "Abrir el libro",
    drag: "arrastra la página para pasarla",
    next: "página siguiente",
    prev: "página anterior",
    count: "{n} de {total}",
    for: "para {name}",
    signed: "firmado por {n} personas",
    signedOne: "firmado por 1 persona",
    more: "y una más,",
    from: "de {name}",
    read: "leer la carta",
    letterFrom: "una carta de {name}",
    back: "volver al libro",
    startOver: "empezar desde el principio",
    photoOf: "foto de {name}",
    photos: "a la luz de la vela",
    book: "Un libro firmado por todos",
  },
};
type Copy = (typeof S)["en"];
/** The template's own lines, for the tests. */
export const COPY = S;

const fill = (line: string, vars: Record<string, string | number>) => line.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));

/** Warm off-white, the colour the candle makes of paper: our own small words. */
const CANDLE_INK = "#F5E6CF";
const ROOM = "#120C08";
/** The picture's height on this screen: the full width of a phone, or the full height of anything wider. */
const PIC_H = `min(100cqh, calc(100cqw * ${FRAME.h} / ${FRAME.w}))`;
/** The picture's width on this screen. */
const PIC_W = `calc(${PIC_H} * ${FRAME.w} / ${FRAME.h})`;

const has = (name: string) => (FRAMES as readonly string[]).includes(name);
/** The wide shot and the steps of leaning in that this set of pictures has. */
const LEAN_PICS = LEAN.filter(has);
const LEAN_LAST = Math.max(1, LEAN_PICS.length - 1);
const READ_QUAD = pageQuad("book-read");

/** The pictures the first screen needs: the wide shot, the lean and the reading view. The loading screen waits for them. */
export const FIRST_ART = LEAN_PICS.map(src);

/** The book in the wide shot, with room round it for a thumb: both pages, in frame pixels. */
const BOOK_HIT = (() => {
  const pts = (["pageLeft", "pageRight"] as const).flatMap((k) => ((META[OPEN]?.[k] as [number, number][] | undefined) ?? []).map(([x, y]) => [x * FRAME.w, y * FRAME.h]));
  if (!pts.length) return { left: 0, top: FRAME.h * 0.5, width: FRAME.w, height: FRAME.h * 0.3 };
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const pad = FRAME.w * 0.04;
  const left = Math.max(0, Math.min(...xs) - pad);
  const top = Math.min(...ys) - pad * 2;
  return { left, top, width: Math.min(FRAME.w, Math.max(...xs) + pad) - left, height: Math.max(...ys) + pad * 2 - top };
})();

type Phase = "wide" | "leaning" | "book";
type Turn = { lo: number; pos: number };
/** What a cross-fade (less motion) fades from: the wide shot, or a page. */
type Fade = { from: "wide" } | { from: number };
type Drag = { id: number; x0: number; y0: number; moved: boolean; lo: number; from: number; active: boolean };

export function Template({ data, mode, onEvent, onReact, onMakeOne }: TemplateProps<SignedBookFields>) {
  const reduce = !!useReducedMotion();
  const s = S[data.locale] ?? S.en;
  const preview = mode === "preview";
  const audio = useGiftAudio(data.music, !preview, MUSIC_CEILING);
  const notes = useMemo(() => (data.contributions ?? []).slice(0, 25), [data.contributions]);
  const pages = useMemo(() => pagesOf(notes), [notes]);
  const last = pages.length - 1;

  const chrome = useGiftChrome();
  // Kept for the tab only on a real gift's page: the editor's "play from the start" means it, and a demo is a demo.
  const remembers = mode === "live" && !!chrome.keepHref;
  const memory = useMemo(() => keptKey(data.recipientName, data.senderName, notes.map((n) => n.key)), [data.recipientName, data.senderName, notes]);
  const [restored] = useState(() => (remembers ? recall(tabStore(), memory, pages.length) : null));

  const [phase, setPhase] = useState<Phase>(preview || restored ? "book" : "wide");
  /** The page at rest, by its own key (a page stays its person's as the list changes round it) and where it was. */
  const [at, setAt] = useState(() => ({ key: restored ? pages[restored].key : "title", index: restored ?? 0 }));
  const found = pages.findIndex((p) => p.key === at.key);
  const page = preview ? previewPage(notes.length) : found >= 0 ? found : Math.min(at.index, last);
  const [turnState, setTurnState] = useState<Turn | null>(null);
  const turn = turnState && turnState.lo >= 0 && turnState.lo + 1 <= last ? turnState : null;
  const [lean, setLeanState] = useState(0);
  const [fade, setFade] = useState<Fade | null>(null);
  const [letter, setLetter] = useState(false);
  const [turned, setTurned] = useState(!!restored);
  const [decoded, setDecoded] = useState(preview);
  const [run, setRun] = useState(0);

  const turnRef = useRef<Turn | null>(null);
  const leanRef = useRef(0);
  const anim = useRef<number | null>(null);
  const drag = useRef<Drag | null>(null);
  const begun = useRef(!!restored);
  const furthest = useRef(restored ?? 0);
  const mutedRef = useRef(false);
  const eventRef = useRef(onEvent);
  const keepImgs = useRef(new Map<string, HTMLImageElement>());
  const { clear } = useTimers();
  useEffect(() => {
    eventRef.current = onEvent;
    mutedRef.current = audio.muted;
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const root = useContainerSize(rootRef);
  const stage = useContainerSize(stageRef);
  const scale = stage.width / FRAME.w;
  const gapTop = root.ready && stage.ready && root.height - stage.height > 2;
  const gapSides = root.ready && stage.ready && root.width - stage.width > 2;

  // ---------- pictures: decoded before they are needed, and kept alive so a swap never flashes ----------
  const want = useCallback((urls: string[]) => {
    for (const url of urls) {
      if (keepImgs.current.has(url)) continue;
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      img.decode?.().catch(() => undefined);
      keepImgs.current.set(url, img);
    }
  }, []);

  const firstPicture = phase === "book" ? readPicture(hasPhoto(pages[page])) : OPEN;
  useEffect(() => {
    if (decoded) return;
    let alive = true;
    const img = new Image();
    img.src = src(firstPicture);
    img
      .decode()
      .catch(() => undefined)
      .then(() => alive && setDecoded(true));
    const fallback = window.setTimeout(() => alive && setDecoded(true), 2500);
    return () => {
      alive = false;
      window.clearTimeout(fallback);
    };
  }, [decoded, firstPicture]);

  // The pictures and photos either side of where the reader is: the turns to the pages before and after, and their prints.
  useEffect(() => {
    if (preview) return;
    const near: string[] = [];
    if (phase !== "book") near.push(...LEAN_PICS, ...turnPictures(false, hasPhoto(pages[1])));
    else {
      for (const lo of [page - 1, page]) if (lo >= 0 && lo + 1 <= last) near.push(...turnPictures(hasPhoto(pages[lo]), hasPhoto(pages[lo + 1])));
    }
    want([...new Set(near)].map(src));
    const photos = [page - 1, page, page + 1, page + 2].map((i) => pages[i]).flatMap((p) => (p?.kind === "note" && p.note.photo ? [p.note.photo.url] : []));
    want(photos);
  }, [preview, phase, page, pages, last, want]);

  // ---------- where they have got to ----------
  useEffect(() => {
    if (remembers && phase === "book") keep(tabStore(), memory, page);
  }, [remembers, memory, phase, page]);

  const begin = () => {
    if (begun.current) return;
    begun.current = true;
    void audio.start();
    eventRef.current?.({ type: "started" });
  };

  const land = (p: number) => {
    const target = Math.max(0, Math.min(last, p));
    setAt({ key: pages[target].key, index: target });
    if (target > furthest.current) {
      furthest.current = target;
      eventRef.current?.({ type: "progress", pct: Math.round(5 + (23 * target) / Math.max(1, last)) });
    }
  };

  // ---------- movement ----------
  const stop = useCallback(() => {
    if (anim.current !== null) cancelAnimationFrame(anim.current);
    anim.current = null;
  }, []);
  useEffect(() => stop, [stop]);

  const setTurn = (t: Turn | null) => {
    turnRef.current = t;
    setTurnState(t);
  };
  const setLean = (v: number) => {
    leanRef.current = v;
    setLeanState(v);
  };
  const tween = (read: () => number, write: (v: number) => void, to: number, ms: number, curve: (t: number) => number, done?: () => void) => {
    stop();
    const from = read();
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / Math.max(1, ms));
      write(from + (to - from) * curve(t));
      if (t < 1) anim.current = requestAnimationFrame(tick);
      else {
        anim.current = null;
        done?.();
      }
    };
    anim.current = requestAnimationFrame(tick);
  };
  const tweenTurn = (to: number, ms: number, curve: (t: number) => number, done: () => void) =>
    tween(
      () => turnRef.current?.pos ?? 0,
      (pos) => turnRef.current && setTurn({ lo: turnRef.current.lo, pos }),
      to,
      ms,
      curve,
      done,
    );

  const openBook = () => {
    if (phase !== "wide" || !decoded || preview) return;
    begin();
    if (reduce) {
      setFade({ from: "wide" });
      setPhase("book");
      land(0);
      return;
    }
    setPhase("leaning");
    tween(
      () => leanRef.current,
      setLean,
      LEAN_LAST,
      LEAN_MS,
      turnEase,
      () => {
        setPhase("book");
        setLean(0);
        land(0);
      },
    );
  };

  const finishTurn = (lo: number, to: number) => {
    setTurn(null);
    land(to >= TURN_END ? lo + 1 : lo);
  };

  /** A whole turn played by itself: the next page (1) or the one before (-1). */
  const turnPage = (dir: 1 | -1) => {
    if (phase !== "book" || letter || preview || anim.current !== null || drag.current?.active) return;
    if ((dir > 0 && page >= last) || (dir < 0 && page <= 0)) return;
    begin();
    setTurned(true);
    if (reduce) {
      setFade({ from: page });
      land(page + dir);
      return;
    }
    const lo = dir > 0 ? page : page - 1;
    const from = dir > 0 ? 0 : TURN_END;
    const to = TURN_END - from;
    setTurn({ lo, pos: from });
    playRustle(mutedRef.current, rustleCue(TURN_MS, turnEase));
    tweenTurn(to, TURN_MS, turnEase, () => finishTurn(lo, to));
  };

  const openLetter = () => {
    begin();
    setLetter(true);
    eventRef.current?.({ type: "progress", pct: 30 });
  };

  const startOver = () => {
    clear();
    stop();
    drag.current = null;
    setTurn(null);
    setFade(null);
    setLean(0);
    setLetter(false);
    setTurned(false);
    setAt({ key: "title", index: 0 });
    setPhase("wide");
    if (remembers) keep(tabStore(), memory, 0);
  };
  const replay = () => {
    startOver();
    begun.current = false;
    furthest.current = 0;
    setRun((r) => r + 1);
  };

  // ---------- a finger on the page ----------
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (phase !== "book" || letter || preview) return;
    const t = turnRef.current;
    // a page already on its way can be caught
    if (t && anim.current !== null) {
      if (reduce) return;
      stop();
      drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: true, lo: t.lo, from: t.pos, active: true };
    } else drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false, lo: -1, from: 0, active: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x0;
    if (!d.moved) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - d.y0)) return;
      d.moved = true;
    }
    if (reduce) return; // no scrub: a swipe turns the page when it lets go
    if (!d.active) {
      // which way: to the left turns this page over, to the right brings the one before back
      if (dx < 0 && page < last) Object.assign(d, { lo: page, from: 0, active: true });
      else if (dx > 0 && page > 0) Object.assign(d, { lo: page - 1, from: TURN_END, active: true });
      else return;
      begin();
      setTurned(true);
      // the finger takes it from where it is: x0 is where the turn started
      d.x0 = e.clientX;
    }
    setTurn({ lo: d.lo, pos: dragTo(d.from, d.x0, e.clientX, stage.width || root.width) });
  };
  const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) {
      // a tap: on the right of the page turns it over, on the left brings the one before back
      const box = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - box.left) / Math.max(1, box.width);
      if (x > 0.58) turnPage(1);
      else if (x < 0.22) turnPage(-1);
      return;
    }
    if (reduce || !d.active) {
      const dx = e.clientX - d.x0;
      if (Math.abs(dx) > 24) turnPage(dx < 0 ? 1 : -1);
      return;
    }
    const t = turnRef.current;
    if (!t) return;
    const to = settleTo(t.pos);
    const ms = settleMs(t.pos, to);
    // the paper is heard as it goes, which is now: quickest the moment it is let go
    if (Math.abs(to - t.pos) > 1.2) playRustle(mutedRef.current, rustleCue(ms, settleEase));
    tweenTurn(to, ms, settleEase, () => finishTurn(t.lo, to));
  };

  // ---------- keys ----------
  const keys = useRef<(e: KeyboardEvent) => void>(() => undefined);
  useEffect(() => {
    keys.current = (e: KeyboardEvent) => {
      if (letter) return;
      const target = e.target as HTMLElement | null;
      const typing = target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
      if (typing) return;
      const free = !target || target === document.body || target === rootRef.current;
      if (e.key === "ArrowRight" || ((e.key === "Enter" || e.key === " ") && free)) {
        if (phase === "wide") {
          e.preventDefault();
          openBook();
        } else if (phase === "book") {
          if (page < last) {
            e.preventDefault();
            turnPage(1);
          } else if (e.key !== "ArrowRight") {
            e.preventDefault();
            openLetter();
          }
        }
      } else if (e.key === "ArrowLeft" && phase === "book") {
        e.preventDefault();
        turnPage(-1);
      }
    };
  });
  useEffect(() => {
    if (preview) return;
    const onKey = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);

  // ---------- the words of the pages ----------
  const title = data.title?.trim() || data.recipientName;
  const words = useMemo<PageWords>(
    () => ({
      title,
      forLine: data.title?.trim() ? fill(s.for, { name: isolated(data.recipientName) }) : null,
      signed: notes.length === 0 ? null : notes.length === 1 ? s.signedOne : fill(s.signed, { n: notes.length }),
      more: s.more,
      from: fill(s.from, { name: isolated(data.senderName) }),
      read: s.read,
      photoOf: (name: string) => fill(s.photoOf, { name }),
    }),
    [title, data.title, data.recipientName, data.senderName, notes.length, s],
  );
  const letterRef = useRef(openLetter);
  useEffect(() => {
    letterRef.current = openLetter;
  });
  const onLetter = useCallback(() => letterRef.current(), []);

  const base = phase === "book" ? readPicture(hasPhoto(pages[page])) : OPEN;
  const hint = preview || !decoded ? null : phase === "wide" ? s.open : phase === "book" && page === 0 && !turned && !turn ? s.drag : null;
  const count = counted(turn ? (turn.pos > TURN_END / 2 ? turn.lo + 1 : turn.lo) : page, pages.length);

  const rootStyle = { ...COVER_VARS, background: ROOM, color: CANDLE_INK, fontFamily: "var(--gift-font-body)" } as CSSProperties;
  const edgeMask = gapSides
    ? "linear-gradient(to right, transparent 0, rgba(0,0,0,.3) 4%, rgba(0,0,0,.78) 8%, #000 12%, #000 95%, transparent 100%)"
    : gapTop
      ? "linear-gradient(to bottom, transparent 0, rgba(0,0,0,.55) 4%, #000 10%, #000 100%)"
      : undefined;
  const live = !preview && !letter;

  return (
    <div
      ref={rootRef}
      className="absolute inset-0 overflow-hidden select-none"
      style={rootStyle}
      data-testid="signed-book"
      data-phase={phase}
      data-page={page}
      data-pages={pages.length}
      data-turning={turn ? "" : undefined}
      aria-label={s.book}
      role="group"
    >
      {/* The room past the picture's edges: the same picture, much bigger, blurred and dimmed, so no edge shows. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" style={{ opacity: decoded ? 1 : 0, transition: "opacity .6s ease" }}>
        <div className="absolute inset-[-12%]" style={{ filter: "blur(30px) brightness(.36) saturate(1.05)" }}>
          <img src={src(base)} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 60%" }} />
        </div>
        <div className="absolute inset-0" style={{ background: "radial-gradient(80% 70% at 50% 60%, transparent 45%, rgba(10,6,3,.55))" }} />
        {gapSides ? (["left", "right"] as const).map((side) => <SideFill key={side} side={side} name={base} />) : null}
      </div>

      {/* The picture: always its full width, standing on the bottom of the screen; full height and centred on anything wider. */}
      <div ref={stageRef} className="absolute bottom-0 left-1/2 -translate-x-1/2" style={{ height: PIC_H, aspectRatio: `${FRAME.w} / ${FRAME.h}`, maskImage: edgeMask, WebkitMaskImage: edgeMask }}>
        <div
          className="pointer-events-none absolute top-0 left-0"
          style={{ width: FRAME.w, height: FRAME.h, transformOrigin: "0 0", transform: `scale(${scale || 0.0001})`, opacity: decoded && stage.ready ? 1 : 0, transition: "opacity .5s ease" }}
          data-frame=""
        >
          {phase === "book" ? (
            <>
              {fade ? (
                <div className="absolute inset-0">{fade.from === "wide" ? <Wide lean={0} only={OPEN} page={pages[0]} words={words} /> : <Rest page={pages[fade.from] ?? pages[0]} words={words} lazy going />}</div>
              ) : null}
              <motion.div
                key={fade ? `fade-${page}-${run}` : "still"}
                className="absolute inset-0"
                initial={fade ? { opacity: 0 } : false}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.55, ease: "easeInOut" }}
                onAnimationComplete={() => fade && setFade(null)}
              >
                {turn ? <Turning lo={pages[turn.lo]} next={pages[turn.lo + 1]} pos={turn.pos} words={words} /> : <Rest page={pages[page]} words={words} lazy={page > 0 && !preview} />}
              </motion.div>
            </>
          ) : (
            <Wide lean={phase === "leaning" ? lean : 0} page={pages[0]} words={words} />
          )}

          {/* Where to touch: a faint warm light over the book, breathing. */}
          {phase === "wide" && decoded && !preview ? <Glow at={[BOOK_HIT.left + BOOK_HIT.width * 0.55, BOOK_HIT.top + BOOK_HIT.height * 0.5]} size={BOOK_HIT.width * 1.05} still={reduce} /> : null}

          {phase === "wide" && !preview ? (
            <button
              type="button"
              aria-label={s.openLabel}
              onClick={openBook}
              className="pointer-events-auto absolute cursor-pointer rounded-[40px] outline-none focus-visible:ring-[6px] focus-visible:ring-[rgba(245,230,207,.7)]"
              style={BOOK_HIT}
              data-testid="book-open"
            />
          ) : null}
        </div>

        {/* The page under a finger: drag it over, or tap its right edge. Under the words, so the page's own button is pressed. */}
        {phase === "book" && live ? (
          <div className="absolute inset-x-0 top-[12%] bottom-[10%]" style={{ touchAction: "none", cursor: turn ? "grabbing" : "grab" }} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} data-testid="book-page" />
        ) : null}

        {/* The last page's own button sits in the picture, above the finger's surface. */}
        {phase === "book" && live && !turn && page === last ? (
          <div className="pointer-events-none absolute top-0 left-0" style={{ width: FRAME.w, height: FRAME.h, transformOrigin: "0 0", transform: `scale(${scale || 0.0001})` }}>
            <OnPage quad={READ_QUAD} data-letter-layer="">
              <LetterButton words={words} onLetter={onLetter} />
            </OnPage>
          </div>
        ) : null}

        {/* Our own small words: what to do, above the page; the count and the turns, at its foot. */}
        {hint ? (
          <motion.p
            key={hint}
            aria-live="polite"
            className="pointer-events-none absolute inset-x-0 text-center text-[max(12px,calc(3.2*var(--k)))] leading-none tracking-[0.24em]"
            style={{ top: phase === "wide" ? "88%" : "17%", color: "rgba(245,230,207,.84)", textShadow: "0 1px 10px rgba(0,0,0,.8)" }}
            initial={preview || reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: phase === "wide" ? 0.6 : 0.3, duration: 0.7 }}
            data-testid="book-hint"
          >
            {hint}
          </motion.p>
        ) : null}

        {phase === "book" ? (
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-[calc(3*var(--k))]" style={{ height: "9.4%", color: CANDLE_INK }} data-testid="book-foot">
            {live ? (
              <FootButton label={s.prev} onClick={() => turnPage(-1)} disabled={page <= 0 && !turn} testid="book-prev">
                ‹
              </FootButton>
            ) : null}
            <p aria-live="polite" className="m-0 min-w-[5.5em] text-center text-[max(12px,calc(3*var(--k)))] leading-none tracking-[0.2em] tabular-nums" style={{ color: "rgba(245,230,207,.78)" }} data-testid="book-count">
              {fill(s.count, count)}
            </p>
            {live ? (
              <FootButton label={s.next} onClick={() => turnPage(1)} disabled={page >= last && !turn} testid="book-next">
                ›
              </FootButton>
            ) : null}
          </div>
        ) : null}

        {restored && phase === "book" && page > 0 && live ? (
          <button
            type="button"
            onClick={startOver}
            className="absolute left-1/2 -translate-x-1/2 rounded-full px-[calc(3*var(--k))] py-[calc(1.4*var(--k))] text-[max(11px,calc(2.7*var(--k)))] leading-none tracking-[0.18em] outline-none focus-visible:ring-2 focus-visible:ring-[rgba(245,230,207,.7)]"
            style={{ top: "6%", color: "rgba(245,230,207,.7)" }}
            data-testid="book-start-over"
          >
            {s.startOver}
          </button>
        ) : null}
      </div>

      {letter ? (
        <motion.div
          key={`letter-${run}`}
          className="absolute inset-0 z-30"
          style={{ background: `radial-gradient(90% 60% at 12% 100%, rgba(232,160,80,.16), transparent 60%), radial-gradient(120% 80% at 50% 0%, #22160e, ${ROOM} 70%)` }}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0.3 : 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <Letter data={data} mode={mode} title={title} s={s} still={preview || reduce} onBack={() => setLetter(false)} onEvent={onEvent} onReact={onReact} onMakeOne={onMakeOne} onReplay={preview ? undefined : replay} />
        </motion.div>
      ) : null}

      {audio.hasMusic && !preview ? <SoundToggle audio={audio} locale={data.locale} /> : null}
    </div>
  );
}

/** Our small round buttons at the foot: candle-coloured, quiet, a thumb's size. */
function FootButton({ label, onClick, disabled, testid, children }: { label: string; onClick: () => void; disabled: boolean; testid: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-11 cursor-pointer place-items-center rounded-full text-[1.6rem] leading-none outline-none focus-visible:ring-2 focus-visible:ring-[rgba(245,230,207,.75)] disabled:cursor-default disabled:opacity-25"
      style={{ color: "rgba(245,230,207,.86)", background: "rgba(18,12,8,.35)" }}
      data-testid={testid}
    >
      <span aria-hidden="true" className="-mt-0.5">
        {children}
      </span>
    </button>
  );
}

const LAST_PAGE: BookPage = { kind: "last", key: "last" };

/** The last page's way to the letter: the page drawn again over the finger's surface, with only its button showing. */
function LetterButton({ words, onLetter }: { words: PageWords; onLetter: () => void }) {
  return <PageInk page={LAST_PAGE} words={words} onLetter={onLetter} buttonOnly />;
}

const Ink = memo(PageInk);
const Photo = memo(PagePhoto);

/** A page at rest under the reader's eyes: the reading picture, the photo on its print, the words on its paper. */
function Rest({ page, words, lazy, going }: { page: BookPage; words: PageWords; lazy: boolean; going?: boolean }) {
  const name = readPicture(hasPhoto(page));
  return (
    <div className="absolute inset-0" data-rest={going ? undefined : page.key} data-going={going ? page.key : undefined} aria-hidden={going || undefined}>
      <img src={src(name)} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 h-full w-full" data-picture={name} />
      {hasPhoto(page) ? (
        <OnPage quad={pageQuad(name)}>
          <Photo page={page} words={words} lazy={lazy} />
        </OnPage>
      ) : null}
      <OnPage quad={pageQuad(name)} blend data-ink="">
        <Ink page={page} words={words} />
      </OnPage>
    </div>
  );
}

/** A leaf on its way over: the turn's pictures in turn, this page's words on the leaf, the next page's under it. */
function Turning({ lo, next, pos, words }: { lo: BookPage; next: BookPage; pos: number; words: PageWords }) {
  const pics = turnPictures(hasPhoto(lo), hasPhoto(next));
  const { lower, frac } = turnPair(pos);
  const leaf = leafAt(pos);
  const ink = leafInk(pos);
  const under = pageQuad(pics[TURN_END]);
  return (
    <div className="absolute inset-0" data-turn={`${lo.key}>${next.key}`} data-pos={pos.toFixed(2)}>
      {pics.map((name, k) => {
        const shown = k === lower || k === lower + 1;
        return (
          <img
            key={`${name}|${k}`}
            src={src(name)}
            alt=""
            aria-hidden="true"
            draggable={false}
            decoding="async"
            className="absolute inset-0 h-full w-full"
            style={{ opacity: k === lower ? 1 : k === lower + 1 ? frac : 0, visibility: shown ? "visible" : "hidden" }}
            data-picture={name}
          />
        );
      })}
      {hasPhoto(next) ? (
        <UnderLeaf quad={under} leaf={leaf}>
          <div style={{ filter: `brightness(${underShade(pos).toFixed(3)})` }}>
            <Photo page={next} words={words} lazy={false} />
          </div>
        </UnderLeaf>
      ) : null}
      <UnderLeaf quad={under} leaf={leaf} blend>
        <Ink page={next} words={words} />
      </UnderLeaf>
      {leaf && ink > 0 ? (
        <>
          {hasPhoto(lo) ? <OnLeaf leaf={leaf} opacity={ink}>{() => <Photo page={lo} words={words} lazy={false} />}</OnLeaf> : null}
          <OnLeaf leaf={leaf} opacity={ink} blend>
            {() => <Ink page={lo} words={words} />}
          </OnLeaf>
        </>
      ) : null}
    </div>
  );
}

/** The wide shot and the lean over the page: the title rides the right-hand page from picture to picture. */
function Wide({ lean, page, words, only }: { lean: number; page: BookPage; words: PageWords; only?: string }) {
  const { lower, frac } = framePair(lean, LEAN_LAST);
  const qa = pageQuad(LEAN_PICS[lower]);
  const qb = pageQuad(LEAN_PICS[lower + 1] ?? LEAN_PICS[lower]);
  const quad: Quad = only ? pageQuad(only) : quadBetween(qa, qb, frac);
  return (
    <div className="absolute inset-0" data-wide="">
      {LEAN_PICS.map((name, k) => {
        const on = only ? name === only : k === lower || k === lower + 1;
        const opacity = only ? (name === only ? 1 : 0) : k === lower ? 1 : k === lower + 1 ? frac : 0;
        return <img key={name} src={src(name)} alt="" aria-hidden="true" draggable={false} decoding="async" className="absolute inset-0 h-full w-full" style={{ opacity, visibility: on ? "visible" : "hidden" }} data-picture={name} />;
      })}
      <OnPage quad={quad} blend data-ink="">
        <Ink page={page} words={words} />
      </OnPage>
    </div>
  );
}

/**
 * Past the picture's side on a wide screen: its own outer strip, mirrored, stretched out to the screen's edge and blurred,
 * so the table goes on instead of stopping.
 */
const STRIP = 0.06;
function SideFill({ side, name }: { side: "left" | "right"; name: string }) {
  const fade = `linear-gradient(to ${side}, #000 28%, rgba(0,0,0,.6) 62%, transparent 96%)`;
  return (
    <div data-side-fill={side} className="absolute bottom-0" style={{ [side]: 0, width: `calc(50% - ${PIC_W} / 2 + 80px)`, height: PIC_H, maskImage: fade, WebkitMaskImage: fade, maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat" }}>
      <div className="absolute inset-[-60px]" style={{ filter: "blur(46px) brightness(.3) saturate(.9)", transform: "scaleX(-1)" }}>
        <div className="absolute inset-0" style={{ backgroundImage: `url(${src(name)})`, backgroundSize: `${100 / STRIP}% 100%`, backgroundPosition: side === "left" ? "0 0" : "100% 0" }} />
      </div>
    </div>
  );
}

/** A soft warm light over the thing to touch. */
function Glow({ at, size, still }: { at: [number, number]; size: number; still: boolean }) {
  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute rounded-full"
      style={{ left: at[0] - size / 2, top: at[1] - size / 2, width: size, height: size * 0.62, background: "radial-gradient(closest-side, rgba(255,214,160,.2), rgba(255,214,160,.07) 55%, transparent)", mixBlendMode: "screen" }}
      initial={{ opacity: 0 }}
      animate={still ? { opacity: 0.8 } : { opacity: [0.25, 0.9, 0.25] }}
      transition={still ? { duration: 0.6 } : { duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
    />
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

/** The sender's own letter, by candlelight: the words, the photos, the ending, and a way back to the book. */
function Letter({
  data,
  mode,
  title,
  s,
  still,
  onBack,
  onEvent,
  onReact,
  onMakeOne,
  onReplay,
}: {
  data: TemplateProps<SignedBookFields>["data"];
  mode: TemplateProps["mode"];
  title: string;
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
  return (
    <NightPage
      data={data}
      mode={mode}
      theme={THEME}
      still={still}
      eyebrow={fill(s.letterFrom, { name: isolated(data.senderName) })}
      gallery={s.photos}
      hero={
        <div className="flex flex-col items-center gap-[calc(3*var(--u))] text-center">
          <button
            ref={back}
            type="button"
            onClick={onBack}
            className="rounded-full px-[calc(4*var(--u))] py-[calc(1.8*var(--u))] text-[calc(2.9*var(--u))] leading-none tracking-[0.18em] outline-none focus-visible:ring-4 focus-visible:ring-white/60"
            style={{ color: "var(--gift-accent-soft)", boxShadow: "inset 0 0 0 1px rgba(var(--gift-accent-rgb), .55)" }}
            data-testid="book-back"
          >
            ← {s.back}
          </button>
          <p dir="auto" className="line-clamp-2 leading-[1.15] text-balance [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-display)", fontSize: "calc(6.4*var(--u))", color: CANDLE_INK }}>
            {title}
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
          <div aria-hidden="true" className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 20% 100%, rgba(255,170,90,.22), transparent 60%), radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(10,5,2,.45))", mixBlendMode: "soft-light" }} />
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
