"use client";

import { useId, type ComponentProps } from "react";
import { motion } from "motion/react";
import type { DoodleNoteFields } from "./schema";

/** When each part of the drawing starts, in seconds after the note is open. The words use these too. */
export const T = { hey: 0.35, opener: 1.2, left: 2.5, right: 3.5, hands: 4.4, names: 4.8, hearts: 5.2, question: 6.3, boxes: 7.4, hint: 8.3 } as const;

const HEART = "M0 30 C -45 -5 -32 -42 0 -18 C 32 -42 45 -5 0 30 Z";
/** A felt pen going back and forth across a heart: clipped to the heart, it reads as coloured in. */
const SCRIBBLE = Array.from({ length: 13 }, (_, i) => `${i === 0 ? "M" : "L"}${-48 + i * 8} ${i % 2 ? 36 : -48}`).join(" ");

type Kind = "trousers" | "dress";
const KINDS: Record<DoodleNoteFields["figures"], [Kind, Kind]> = {
  "trousers-dress": ["trousers", "dress"],
  "dress-trousers": ["dress", "trousers"],
  "both-trousers": ["trousers", "trousers"],
  "both-dresses": ["dress", "dress"],
};

const JOIN = { x: 330, y: 246 };

/** One stick figure as pen strokes, in the order a hand would draw them. `dir` points at the other one. */
function figure(kind: Kind, x: number, dir: 1 | -1): string[] {
  const head = `M${x - 34} 131 a34 33 0 1 0 68 -1 a34 33 0 1 0 -68 1`;
  const reach = `M${x} 212 L${JOIN.x} ${JOIN.y}`;
  const wave = `M${x} 212 L${x - dir * 54} ${kind === "dress" ? 250 : 262}`;
  if (kind === "trousers") {
    return [head, `M${x} 165 L${x + 2} 288`, `M${x + 2} 288 L${x - 34} 368`, `M${x + 2} 288 L${x + 38} 366`, wave, reach];
  }
  return [
    head,
    `M${x - 27} 110 Q${x - 60} 122 ${x - 47} 170`,
    `M${x + 27} 110 Q${x + 60} 120 ${x + 49} 168`,
    `M${x} 165 L${x} 198 L${x - 54} 312 L${x + 56} 310 L${x} 198`,
    `M${x - 22} 312 L${x - 23} 366`,
    `M${x + 22} 311 L${x + 23} 366`,
    wave,
    reach,
  ];
}

function Stroke({ d, at, dur = 0.3, instant, ...rest }: { d: string; at: number; dur?: number; instant: boolean } & Omit<ComponentProps<typeof motion.path>, "d">) {
  return (
    <motion.path
      d={d}
      fill="none"
      initial={instant ? false : { pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ pathLength: { delay: at, duration: dur, ease: "easeInOut" }, opacity: { delay: at, duration: 0.01 } }}
      {...rest}
    />
  );
}

function Heart({ x, y, scale, rotate = 0, at, instant, filled, fillAt, accent }: { x: number; y: number; scale: number; rotate?: number; at: number; instant: boolean; filled: boolean; fillAt: number; accent: string }) {
  const id = useId();
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <clipPath id={id}>
        <path d={HEART} />
      </clipPath>
      {filled ? (
        <g clipPath={`url(#${id})`}>
          <Stroke d={SCRIBBLE} at={instant ? 0 : fillAt} dur={0.7} instant={instant} stroke={accent} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
      <Stroke d={HEART} at={at} dur={0.45} instant={instant} stroke={accent} strokeWidth={5 / scale + 1.6} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

const short = (name: string) => (name.length > 11 ? `${name.slice(0, 10)}…` : name);

/**
 * The drawing in the middle of the note: the two of them holding hands and four hearts waiting to be
 * coloured in. `answered` colours the hearts and puts the arrow through the big one.
 */
export function Doodles({ figures, pen, accent, instant, answered, left, right }: { figures: DoodleNoteFields["figures"]; pen: string; accent: string; instant: boolean; answered: boolean; left: string; right: string }) {
  const [a, b] = KINDS[figures];
  const pa = figure(a, 235, 1);
  const pb = figure(b, 425, -1);
  const step = (count: number) => 0.85 / count;
  const hearts = [
    { x: 330, y: 74, scale: 1.25, rotate: 0 },
    { x: 578, y: 172, scale: 2.2, rotate: 12 },
    { x: 84, y: 152, scale: 1.5, rotate: -14 },
    { x: 96, y: 352, scale: 1.05, rotate: 9 },
  ];
  return (
    <svg viewBox="0 0 660 450" className="block h-full w-full overflow-visible" aria-hidden="true">
      <g stroke={pen} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
        {pa.map((d, i) => (
          <Stroke key={`a${i}`} d={d} at={i === pa.length - 1 ? T.hands : T.left + i * step(pa.length)} dur={step(pa.length) + 0.1} instant={instant} />
        ))}
        {pb.map((d, i) => (
          <Stroke key={`b${i}`} d={d} at={i === pb.length - 1 ? T.hands + 0.15 : T.right + i * step(pb.length)} dur={step(pb.length) + 0.1} instant={instant} />
        ))}
      </g>
      <motion.g initial={instant ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: T.names, duration: 0.4 }} fill={pen} style={{ fontFamily: "var(--gift-font-hand)" }} fontSize={38} textAnchor="middle">
        <text x={235} y={424}>{short(left)}</text>
        <text x={425} y={424}>{short(right)}</text>
      </motion.g>
      {hearts.map((h, i) => (
        <Heart key={i} {...h} at={T.hearts + i * 0.22} instant={instant} filled={answered} fillAt={0.15 + i * 0.3} accent={accent} />
      ))}
      {answered ? (
        <g stroke={accent} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
          <Stroke d="M474 262 L672 96" at={instant ? 0 : 1.5} dur={0.35} instant={instant} />
          <Stroke d="M672 96 l-44 6 M672 96 l-8 44" at={instant ? 0 : 1.85} dur={0.2} instant={instant} />
        </g>
      ) : null}
    </svg>
  );
}

/** A box drawn by hand, and the tick that goes in it. */
export function TickBox({ pen, accent, ticked, instant, at }: { pen: string; accent: string; ticked: boolean; instant: boolean; at: number }) {
  return (
    <svg viewBox="0 0 60 60" className="block h-full w-full overflow-visible" aria-hidden="true">
      <Stroke d="M9 11 L50 9 L52 50 L10 52 Z" at={at} dur={0.4} instant={instant} stroke={pen} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      {ticked ? <Stroke d="M14 30 L27 46 L62 -4" at={0} dur={0.35} instant={false} stroke={accent} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /> : null}
    </svg>
  );
}

/** The little heart on the front of the folded note. */
export function CoverHeart({ accent, instant }: { accent: string; instant: boolean }) {
  return (
    <svg viewBox="-50 -50 100 90" className="block h-full w-full overflow-visible" aria-hidden="true">
      <Stroke d={HEART} at={0.9} dur={0.6} instant={instant} stroke={accent} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
