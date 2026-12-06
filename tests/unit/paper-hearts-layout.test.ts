import { describe, expect, it } from "vitest";
import { HEADROOM, HEART_BOX, MOON, VB, hangingLayout, heartsDrop } from "@/templates/paper-hearts/layout";

/** Where the highest heart's top is on screen, as a share of the screen's height, with the hearts let down by `drop`. */
function highestTop(width: number, height: number, count: number, drop: number): number {
  const stageH = Math.max(height, (width * VB.h) / VB.w);
  const su = stageH / VB.h;
  const top = Math.min(...hangingLayout(count).map((h) => h.y + drop + HEART_BOX.y * h.s));
  return (top * su - (stageH - height) / 2) / height;
}

describe("Paper Hearts on a phone on its side", () => {
  it("lets every heart down below the top of a short landscape screen", () => {
    for (const [w, h] of [[844, 342], [844, 390], [667, 375], [932, 430], [740, 360]])
      for (const count of [3, 4, 5]) {
        const drop = heartsDrop(w, h, hangingLayout(count));
        expect(drop, `${w}×${h}, ${count} hearts`).toBeGreaterThan(0);
        expect(highestTop(w, h, count, drop), `${w}×${h}, ${count} hearts`).toBeGreaterThanOrEqual(HEADROOM - 1e-9);
      }
  });

  it("never lets a heart down onto the moon", () => {
    for (const count of [3, 4, 5]) {
      const hearts = hangingLayout(count);
      const drop = heartsDrop(2000, 300, hearts);
      for (const h of hearts) expect(h.y + drop + (HEART_BOX.y + HEART_BOX.h) * h.s).toBeLessThan(MOON.y - MOON.r);
    }
  });

  it("keeps the look test's own layout on a portrait phone, a tablet and a laptop", () => {
    for (const [w, h] of [[390, 844], [360, 640], [1024, 768], [1280, 720], [0, 0]]) expect(heartsDrop(w, h, hangingLayout(4)), `${w}×${h}`).toBe(0);
  });
});
