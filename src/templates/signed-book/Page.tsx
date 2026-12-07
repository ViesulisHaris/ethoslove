"use client";
/* eslint-disable @next/next/no-img-element */

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { isolated } from "@/lib/group/bidi";
import { CONTENT_H, CONTENT_W, STRIPS, rectToQuad, stripFacing, stripQuad, underClip, type Leaf, type Quad } from "./geometry";
import { MARGIN, NAME_BOX, NAME_LEAST, NOTE_LEAST, TITLE_LEAST, WINDOW, handOf, nameSize, noteBox, noteSize, spillsOut, titleSize, type BookPage } from "./pages";

/** Ink on the page: dark warm brown, multiplied into the paper so its grain and the candle's shading show through. */
export const INK = "#2B1D12";

const PW = CONTENT_W / 100;
const pw = (n: number) => `${(n * PW).toFixed(2)}px`;

export type PageWords = {
  title: string;
  forLine: string | null;
  signed: string | null;
  more: string;
  from: string;
  read: string;
  photoOf: (name: string) => string;
};

/** The page's box: CONTENT_W × CONTENT_H of its own pixels, with nothing drawn on it but what is written. */
const BOX: CSSProperties = { position: "absolute", left: 0, top: 0, width: CONTENT_W, height: CONTENT_H, transformOrigin: "0 0" };

/** Laid on the picture's page by one homography. */
export function OnPage({ quad, children, blend, opacity, style, ...rest }: { quad: Quad; children: ReactNode; blend?: boolean; opacity?: number; style?: CSSProperties } & Record<`data-${string}`, string | boolean | undefined>) {
  return (
    <div {...rest} className="pointer-events-none" style={{ ...BOX, transform: rectToQuad(0, 0, CONTENT_W, CONTENT_H, quad), mixBlendMode: blend ? "multiply" : undefined, opacity, ...style }}>
      {children}
    </div>
  );
}

/**
 * Laid on the turning leaf as sixteen vertical strips, each its own homography onto the leaf between two of its
 * seventeen points: so the words bend with the paper. A hair of overlap between strips keeps a seam from showing.
 */
export function OnLeaf({ leaf, children, blend, opacity }: { leaf: Leaf; children: (strip: number) => ReactNode; blend?: boolean; opacity: number }) {
  if (opacity <= 0) return null;
  const w = CONTENT_W / STRIPS;
  return (
    <div data-leaf="" className="pointer-events-none absolute inset-0" style={{ mixBlendMode: blend ? "multiply" : undefined, opacity }}>
      {Array.from({ length: STRIPS }, (_, i) => {
        // a strip whose back is toward the reader shows none of the words on its face
        const facing = stripFacing(leaf, i);
        if (facing <= 0) return null;
        const left = Math.max(0, i * w - 0.6);
        const right = Math.max(0, CONTENT_W - (i + 1) * w - 0.6);
        return (
          <div key={i} aria-hidden="true" data-strip={i} style={{ ...BOX, opacity: facing < 1 ? facing : undefined, transform: rectToQuad(i * w, 0, w, CONTENT_H, stripQuad(leaf, i)), clipPath: `inset(0 ${right.toFixed(2)}px 0 ${left.toFixed(2)}px)` }}>
            {children(i)}
          </div>
        );
      })}
    </div>
  );
}

/** The page under the turning leaf: on the page, cut away wherever the leaf is in front of it. */
export function UnderLeaf({ quad, leaf, children, blend }: { quad: Quad; leaf: Leaf | null; children: ReactNode; blend?: boolean }) {
  return (
    <div data-under="" className="pointer-events-none absolute inset-0" style={{ clipPath: underClip(leaf), WebkitClipPath: underClip(leaf), mixBlendMode: blend ? "multiply" : undefined }}>
      <div style={{ ...BOX, transform: rectToQuad(0, 0, CONTENT_W, CONTENT_H, quad) }}>{children}</div>
    </div>
  );
}

/**
 * Words that must stay inside their box: set at the size their length asks for, then brought down a step at a time
 * for as long as they spill out of it (a face that sets wider, a word longer than the line, a script drawn in another
 * face). Measured in the box's own pixels, which no transform changes; the size is written straight onto the element,
 * so measuring never re-renders anything. Fonts that arrive late are measured again.
 */
function FitText({ size, least, text, className, style, as: Tag = "p", ...rest }: { size: number; least: number; text: string; className?: string; style?: CSSProperties; as?: "p" | "blockquote" | "h1" } & Record<`data-${string}`, string | boolean | undefined>) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // A box as tall as its own lines (the signature, standing on its foot) is held to its most; a fixed box to itself.
    // (A face's tall letters reach part of an em past the line they sit on: that is not spilling out. See spillsOut.)
    const room = () => {
      const most = getComputedStyle(el).maxHeight;
      return most.endsWith("px") ? parseFloat(most) : el.clientHeight;
    };
    const spills = (at: number) => spillsOut({ scrollH: el.scrollHeight, room: room(), scrollW: el.scrollWidth, clientW: el.clientWidth, fontPx: at * PW });
    const fit = () => {
      let at = size;
      el.style.fontSize = pw(at);
      while (at > least && spills(at)) {
        at = Math.max(least, at * 0.93);
        el.style.fontSize = pw(at);
      }
      el.dataset.fit = at.toFixed(2);
    };
    fit();
    // Measured again whenever what it was measured with changes: a face arriving, or the box it stands in resizing.
    let alive = true;
    let queued = 0;
    const again = () => {
      if (!alive || queued) return;
      queued = requestAnimationFrame(() => {
        queued = 0;
        if (alive) fit();
      });
    };
    const fonts = document.fonts;
    fonts?.ready.then(again).catch(() => undefined);
    fonts?.addEventListener?.("loadingdone", again);
    const holder = el.parentElement;
    let seen = holder ? `${holder.clientWidth}x${holder.clientHeight}` : "";
    const watch =
      holder && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            const now = `${holder.clientWidth}x${holder.clientHeight}`;
            if (now !== seen) {
              seen = now;
              again();
            }
          })
        : null;
    if (holder) watch?.observe(holder);
    return () => {
      alive = false;
      if (queued) cancelAnimationFrame(queued);
      fonts?.removeEventListener?.("loadingdone", again);
      watch?.disconnect();
    };
  }, [size, least, text]);
  return (
    <Tag ref={ref as never} dir="auto" className={className} style={{ ...style, fontSize: pw(size) }} data-size={size.toFixed(2)} {...rest}>
      {text}
    </Tag>
  );
}

/** A page's writing: the title page's print, one person's note and name, or the hand-over to the letter. */
export function PageInk({ page, words, onLetter, still, buttonOnly }: { page: BookPage; words: PageWords; onLetter?: () => void; still?: boolean; buttonOnly?: boolean }) {
  const ink: CSSProperties = { color: INK };
  const across: CSSProperties = { position: "absolute", left: `${MARGIN.left * 100}%`, right: `${MARGIN.right * 100}%` };

  if (page.kind === "title") {
    return (
      <div data-paper="" data-page-kind="title" style={{ ...BOX, ...ink }}>
        <div style={{ ...across, top: "16%", bottom: "26%" }} className="flex flex-col items-center justify-center text-center">
          <FitText
            as="h1"
            data-title=""
            size={titleSize(words.title.length)}
            least={TITLE_LEAST}
            text={words.title}
            className="m-0 max-h-[72%] w-full overflow-hidden leading-[1.08] text-balance [overflow-wrap:anywhere]"
            style={{ fontFamily: "var(--gift-font-display)", fontWeight: 500, letterSpacing: "0.005em" }}
          />
          {words.forLine ? (
            <FitText size={5.4} least={3.4} text={words.forLine} className="m-0 mt-[5%] max-h-[20%] w-full overflow-hidden leading-[1.2] italic [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-display)", opacity: 0.86 }} />
          ) : null}
        </div>
        {words.signed ? (
          <p className="absolute m-0 text-center uppercase" style={{ ...across, bottom: "9%", fontFamily: "var(--gift-font-body)", fontSize: pw(3.1), letterSpacing: "0.24em", opacity: 0.72 }}>
            {words.signed}
          </p>
        ) : null}
      </div>
    );
  }

  if (page.kind === "last") {
    // The page's button is pressed above the finger's surface, so it is drawn twice: here its place is held (the words
    // sit where they will), and a copy of the page laid over everything shows the button alone (`buttonOnly`).
    const button = buttonOnly ? "only" : "hold";
    return (
      <div data-paper={button === "only" ? undefined : ""} data-page-kind="last" style={{ ...BOX, ...ink, visibility: button === "only" ? "hidden" : undefined }}>
        <div style={{ ...across, top: "24%", bottom: "20%" }} className="flex flex-col items-center justify-center text-center">
          <div aria-hidden={button === "only" ? true : undefined} className="flex w-full flex-col items-center" data-last-words="">
            <p className="m-0 leading-[1.15]" style={{ fontFamily: "var(--gift-font-hand)", fontSize: pw(8.6), rotate: "-1.5deg" }}>
              {words.more}
            </p>
            <FitText size={8.6} least={4} text={words.from} className="m-0 mt-[3%] w-full overflow-hidden leading-[1.15] [overflow-wrap:anywhere]" style={{ fontFamily: "var(--gift-font-hand)", rotate: "-1.5deg", maxHeight: CONTENT_H * 0.18 }} />
          </div>
          {button === "only" && onLetter ? (
            <button
              type="button"
              tabIndex={still ? -1 : undefined}
              onClick={onLetter}
              data-letter-button=""
              className="pointer-events-auto mt-[9%] cursor-pointer rounded-[2px] px-[3%] py-[1.5%] uppercase underline decoration-1 underline-offset-[0.35em] outline-none focus-visible:ring-2"
              style={{ visibility: "visible", fontFamily: "var(--gift-font-body)", fontSize: pw(3.6), letterSpacing: "0.2em", color: INK, ["--tw-ring-color" as string]: INK }}
            >
              {words.read} →
            </button>
          ) : (
            <span aria-hidden="true" className="mt-[9%] px-[3%] py-[1.5%] uppercase" style={{ visibility: "hidden", fontFamily: "var(--gift-font-body)", fontSize: pw(3.6), letterSpacing: "0.2em" }}>
              {words.read} →
            </span>
          )}
        </div>
      </div>
    );
  }

  const { note } = page;
  const photo = !!note.photo;
  const box = noteBox(photo);
  const hand = handOf(note.key);
  return (
    <div data-paper="" data-page-kind="note" data-key={note.key} style={{ ...BOX, ...ink }}>
      <FitText
        as="blockquote"
        data-note=""
        size={noteSize(note.note.length, photo) * hand.scale}
        least={NOTE_LEAST}
        text={note.note}
        className="absolute m-0 overflow-visible whitespace-pre-line [overflow-wrap:anywhere]"
        style={{
          ...across,
          top: `${box.top * 100}%`,
          height: `${(box.bottom - box.top) * 100}%`,
          fontFamily: "var(--gift-font-hand)",
          lineHeight: hand.lead,
          rotate: `${hand.tilt.toFixed(2)}deg`,
          translate: `${pw(hand.nudge)} 0`,
          transformOrigin: "0 0",
        }}
      />
      <FitText
        data-name=""
        size={nameSize([...note.name].length)}
        least={NAME_LEAST}
        text={note.name}
        className="absolute m-0 overflow-visible text-right leading-[1.12] [overflow-wrap:anywhere]"
        style={{
          right: `${MARGIN.right * 100 + 1}%`,
          width: `${NAME_BOX.width * 100}%`,
          // standing on the foot of its box: as tall as its lines, never taller than the box
          bottom: `${(1 - NAME_BOX.bottom) * 100}%`,
          maxHeight: Math.round((NAME_BOX.bottom - NAME_BOX.top) * CONTENT_H),
          fontFamily: "var(--gift-font-hand)",
          rotate: `${hand.signTilt.toFixed(2)}deg`,
          transformOrigin: "100% 50%",
        }}
      />
    </div>
  );
}

/**
 * A person's photo, laid exactly over the taped print's dark window and graded warm, as if the candle were on it: no
 * paper-white left in it. Drawn apart from the ink, which is multiplied into the page, so the photo keeps its own light.
 */
export function PagePhoto({ page, words, lazy }: { page: BookPage; words: PageWords; lazy: boolean }) {
  if (page.kind !== "note" || !page.note.photo) return null;
  const { photo, name } = page.note;
  const corners = WINDOW.map(([u, v]) => [u * CONTENT_W, v * CONTENT_H] as const) as unknown as Quad;
  const w = Math.hypot(corners[1][0] - corners[0][0], corners[1][1] - corners[0][1]);
  const h = Math.hypot(corners[3][0] - corners[0][0], corners[3][1] - corners[0][1]);
  return (
    <div style={BOX} data-photo-box="">
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: "0 0", transform: rectToQuad(0, 0, w, h, corners), overflow: "hidden", background: "#2a211a" }}>
        <img
          src={photo.url}
          alt={words.photoOf(isolated(name))}
          width={photo.width}
          height={photo.height}
          loading={lazy ? "lazy" : undefined}
          decoding="async"
          draggable={false}
          className="block h-full w-full object-cover"
          style={{ filter: "sepia(.22) saturate(.86) brightness(.84) contrast(.94)" }}
          data-note-photo=""
        />
        <div aria-hidden="true" className="absolute inset-0" style={{ background: "radial-gradient(120% 110% at 18% 0%, rgba(255,196,128,.32), rgba(150,90,40,.28) 70%, rgba(60,32,14,.42))", mixBlendMode: "multiply" }} />
      </div>
    </div>
  );
}
