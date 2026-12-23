import type { SceneArt } from "../_shared/scene/stage";

/** Written by scripts/art/ten/pack_coupons.mjs. All lengths are the picture's own pixels. */
export const ART = {
  slug: "the-fine-print",
  w: 3240,
  h: 1920,
  middle: { x: 1080, w: 1080 },
  plates: ["pad", "last"],
  cuts: { slip: [1203,316,797,1158] },
  at: { slip: [[1331.2,318.8],[1994.5,375.7],[1914.2,1475.9],[1199.1,1409.6]], cover: [[1345.2,134.5],[2016,191.2],[2004.7,347.3],[1326.4,289.3]] },
} as const satisfies SceneArt;

/** How far down the coupon (0 its top edge, 1 its foot) the middle of each line is printed, and the most a line may take of its width. */
export const ROWS = {"tear":0.0244,"banner":0.5233,"headline":0.6308,"sub":0.7238,"small":[0.8285,0.8576,0.8866],"number":0.9273,"stamp":0.6744,"textWidth":0.74,"bannerWidth":0.7} as const;
export const COVER_ROWS = {"title":0.5618,"owner":0.8652} as const;
