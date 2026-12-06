"use client";

import { useMemo, type CSSProperties, type ReactNode } from "react";
import { motion } from "motion/react";
import type { PaperHeartsFields } from "./schema";
import { FIGURES, HEART_BOX, HILLS, MOON_PATH, VIEWBOX, heartPath } from "./layout";

/**
 * The papers each sky is cut from: the sky by day and by night, the four hills back to front, the silhouettes,
 * and the moon's glow at night (inner, middle, edge, as r,g,b). A warm glow over the mint sky's blue night
 * mixed to a grey smudge round the moon, so mint glows a cool moonlight.
 */
export type Palette = { sky: string; night: string; hills: [string, string, string, string]; ink: string; shadow: string; glow: [string, string, string] };

export const PALETTES: Record<PaperHeartsFields["sky"], Palette> = {
  blush: { sky: "#F8DCD3", night: "#2B1631", hills: ["#F2A7A8", "#E2636B", "#B3202E", "#5B1A26"], ink: "#5B1A26", shadow: "#3A0D12", glow: ["255,238,210", "255,226,196", "255,220,190"] },
  peach: { sky: "#FBE3CF", night: "#2E1A33", hills: ["#F6B79C", "#EB7F67", "#C63A3A", "#621D29"], ink: "#5E1B27", shadow: "#47160F", glow: ["255,238,210", "255,226,196", "255,220,190"] },
  lilac: { sky: "#ECE1F2", night: "#1E1838", hills: ["#D4BCE0", "#AB86BC", "#7A4B8F", "#3B2249"], ink: "#3B2249", shadow: "#221030", glow: ["255,238,210", "255,226,196", "255,220,190"] },
  mint: { sky: "#DDEDE1", night: "#102C38", hills: ["#B9D6BE", "#8BB698", "#5C8A6C", "#2D4738"], ink: "#2D4738", shadow: "#0F2318", glow: ["226,242,238", "200,228,226", "190,222,222"] },
};

/** Paper that is the same in every sky: the moon, the clouds, the hearts, the strings. */
export const PAPER = { cream: "#FFF6EA", hearts: ["#D8323F", "#F2A7A8", "#F7C9C4"] as const, string: "#B9414B", star: "#FFF1CF" };

/** Every layer of the scene is its own SVG on the same stage, so a moving one never repaints a still one. */
function Layer({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox={VIEWBOX} className={`absolute inset-0 block h-full w-full overflow-visible ${className ?? ""}`} style={style} aria-hidden="true">
      {children}
    </svg>
  );
}

/**
 * The two filters of the look test. `lift` is the drop shadow every layer of paper casts on the one
 * behind it; `cut` also wobbles the edge, and is kept to the small pieces (clouds, the two figures)
 * because turbulence over a full screen is slow on a phone. The big pieces have the wobble baked in.
 */
export function Filters({ ids, shadow }: { ids: { lift: string; cut: string }; shadow: string }) {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <filter id={ids.lift} x="-5%" y="-10%" width="110%" height="130%">
          <feDropShadow dx="0" dy="7" stdDeviation="6" floodColor={shadow} floodOpacity="0.32" />
        </filter>
        <filter id={ids.cut} x="-10%" y="-10%" width="120%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="3" result="w" />
          <feDisplacementMap in="SourceGraphic" in2="w" scale="5" result="d" />
          <feDropShadow in="d" dx="0" dy="7" stdDeviation="6" floodColor={shadow} floodOpacity="0.32" />
        </filter>
      </defs>
    </svg>
  );
}

const CLOUD_A = "M120 640 q20 -60 80 -50 q30 -60 100 -30 q60 -10 70 50 q40 10 30 40 h-290 q-20 -5 10 -10z";
const CLOUD_B = "M730 560 q20 -50 70 -40 q40 -50 100 -10 q50 0 50 50 z";

export function Moon({ lift }: { lift: string }) {
  return (
    <Layer>
      <path d={MOON_PATH} fill={PAPER.cream} filter={`url(#${lift})`} />
    </Layer>
  );
}

/** The look test's two clouds, and three more out to the sides for a wide screen. */
export function Clouds({ cut }: { cut: string }) {
  return (
    <Layer>
      <g filter={`url(#${cut})`} fill={PAPER.cream}>
        <path d={CLOUD_A} />
        <path d={CLOUD_B} />
        <path d={CLOUD_A} transform="translate(-1010 -110)" />
        <path d={CLOUD_B} transform="translate(860 150)" />
        <path d={CLOUD_A} transform="translate(1510 -250)" />
      </g>
    </Layer>
  );
}

export function Hills({ which, palette, lift }: { which: [number, number]; palette: Palette; lift: string }) {
  return (
    <Layer>
      {which.map((i) => (
        <path key={i} d={HILLS[i]} fill={palette.hills[i]} filter={`url(#${lift})`} />
      ))}
    </Layer>
  );
}

type Kind = "trousers" | "dress";
const KINDS: Record<PaperHeartsFields["figures"], [Kind, Kind]> = {
  "trousers-dress": ["trousers", "dress"],
  "dress-trousers": ["dress", "trousers"],
  "both-trousers": ["trousers", "trousers"],
  "both-dresses": ["dress", "dress"],
};

/** One silhouette, drawn from its feet up, seen from behind. `dir` points at the other one. */
function Figure({ kind, x, ground, dir, ink, scarf, lean, instant, cut }: { kind: Kind; x: number; ground: number; dir: 1 | -1; ink: string; scarf: string; lean: boolean; instant: boolean; cut: string }) {
  const hand = [FIGURES.hands[0] - x, FIGURES.hands[1] - ground];
  const shoulder = kind === "trousers" ? [dir * 38, -216] : [dir * 17, -210];
  return (
    <g transform={`translate(${x} ${ground})`}>
      <motion.g
        style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
        initial={false}
        animate={{ rotate: lean ? dir * 6 : 0 }}
        transition={{ duration: instant ? 0 : 1.6, delay: instant ? 0 : 1.1, ease: [0.4, 0, 0.2, 1] }}
      >
        <g filter={`url(#${cut})`} fill={ink}>
          {kind === "trousers" ? (
            <>
              <circle cx={0} cy={-302} r={40} />
              <path d="M-44 -226 q44 -36 88 0 l8 130 h-20 l-6 96 h-20 l-6 -84 l-6 84 h-20 l-6 -96 h-20 z" />
            </>
          ) : (
            <>
              <circle cx={0} cy={-262} r={36} />
              <circle cx={-dir * 28} cy={-304} r={16} />
              <path d="M-22 -216 q22 -14 44 0 l66 216 q-88 22 -176 0 z" />
            </>
          )}
          <path d={`M${shoulder[0]} ${shoulder[1]} L${hand[0]} ${hand[1]}`} fill="none" stroke={ink} strokeWidth={18} strokeLinecap="round" />
        </g>
        {kind === "trousers" ? (
          <g filter={`url(#${cut})`}>
            <path d="M-34 -250 q34 16 68 0 l4 22 q-18 10 -34 8 l-6 70 h-22 l4 -70 q-10 -4 -18 -10 z" fill={scarf} />
          </g>
        ) : null}
      </motion.g>
    </g>
  );
}

export function Couple({ figures, ink, lean, instant, cut }: { figures: PaperHeartsFields["figures"]; ink: string; lean: boolean; instant: boolean; cut: string }) {
  const [a, b] = KINDS[figures];
  return (
    <Layer>
      <Figure kind={a} x={FIGURES.left.x} ground={FIGURES.left.ground} dir={1} ink={ink} scarf={PAPER.hearts[0]} lean={lean} instant={instant} cut={cut} />
      <Figure kind={b} x={FIGURES.right.x} ground={FIGURES.right.ground} dir={-1} ink={ink} scarf={PAPER.hearts[0]} lean={lean} instant={instant} cut={cut} />
    </Layer>
  );
}

function starPath(r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.46 : r;
    pts.push(`${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

/** Paper stars for the night: the first seven over the picture, the rest out to the sides of a wide screen. */
const STARS: [number, number, number][] = [
  [165, 205, 30], [425, 110, 22], [640, 330, 34], [860, 170, 26], [975, 470, 19], [330, 470, 18], [95, 760, 16],
  [-300, 200, 24], [-620, 560, 20], [-900, 300, 28], [-1120, 700, 17], [1260, 640, 18], [1420, 260, 26], [1720, 520, 20], [2020, 210, 24],
];

export function Stars({ instant, lift }: { instant: boolean; lift: string }) {
  return (
    <Layer>
      <g filter={`url(#${lift})`}>
        {STARS.map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${(i * 23) % 40 - 20})`}>
            <motion.path
              d={starPath(r)}
              fill={PAPER.star}
              strokeLinejoin="round"
              stroke={PAPER.star}
              strokeWidth={r * 0.18}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
              initial={instant ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={instant ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 13, delay: 1.2 + (i % 7) * 0.22 + Math.floor(i / 7) * 0.1 }}
            />
          </g>
        ))}
      </g>
    </Layer>
  );
}

/**
 * One paper heart, in its own box (see HEART_BOX), with the soft shadow paper casts. `unit` is how big
 * one unit of the scene is on screen, so the shadow matches the layers' (7 down, 6 soft).
 */
export function PaperHeart({ seed, scale, color, shadow, unit = "var(--su)", className, style }: { seed: string; scale: number; color: string; shadow: string; unit?: string; className?: string; style?: CSSProperties }) {
  const d = useMemo(() => heartPath(seed, scale), [seed, scale]);
  return (
    <svg
      viewBox={`${HEART_BOX.x} ${HEART_BOX.y} ${HEART_BOX.w} ${HEART_BOX.h}`}
      className={`block h-full w-full overflow-visible ${className ?? ""}`}
      style={{ filter: `drop-shadow(0 calc(7 * ${unit}) calc(9 * ${unit}) ${shadow}55)`, ...style }}
      aria-hidden="true"
    >
      <path d={d} fill={color} />
    </svg>
  );
}
