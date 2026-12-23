export default async function play({ page, shot, wait, drag, centre, letter, reduce, w }) {
  const ball = '[data-testid="snowball"]';
  await page.getByTestId("snowball").waitFor(); await wait(2300); await shot("start");
  const phase = () => page.locator('[data-testid="build-a-snowman"]').getAttribute("data-phase");
  /** Until the gift has got there, however slow the machine. */
  const till = async (ok) => { for (let i = 0; i < 200 && !ok(await phase()); i++) await wait(100); };
  for (let k = 0; k < 3; k++) {
    if (reduce || k === 2) { for (let i = 0; i < 6 && (await phase()) === `roll-${k}`; i++) { await page.getByTestId("snowball").click({ force: true }); await till((p) => p !== `roll-${k}`); await wait(500); } }
    else for (let i = 0; i < 9 && (await phase()) === `roll-${k}`; i++) {
      const b = await centre(ball); const right = i % 2 === 0;
      const x = right ? Math.min(w - 40, b.x + 330) : Math.max(40, b.x - 330);
      await drag({ x: b.x, y: b.y }, { x, y: b.y + (i % 3 === 0 ? -36 : 26) }, { steps: 26, ms: 9, at: i === 1 ? { 0.5: () => shot(`roll${k}`) } : {} });
      await wait(360); // it rolls on a little
    }
    await wait(500); await shot(`full${k}`);
    const b = await centre(ball);
    const F = await page.evaluate(() => { const r = document.querySelector('[data-plate="garden"]').getBoundingClientRect(); return { s: r.height / 1600, y: r.top }; });
    const midX = await page.evaluate(() => { const m = document.querySelector('[data-cut="man-1"]').getBoundingClientRect(); return m.left + (1124 - 395) * (m.width / 1240); });
    const ty = [1000, 737, 567][k];
    if (reduce || k === 2) await page.getByTestId("snowball").click({ force: true });
    else await drag({ x: b.x, y: b.y }, { x: midX, y: F.y + ty * F.s }, { steps: 22, at: k ? { 0.7: () => shot(`lift${k}`) } : {} });
    await till((p) => p === (k < 2 ? `roll-${k + 1}` : "dress")); await wait(900); await shot(`stood${k + 1}`);
  }
  await page.getByTestId("put-carrot").waitFor(); await wait(900); await shot("dress");
  for (const t of ["carrot", "coal", "arms", "scarf", "hat"]) {
    const a = await centre(`[data-testid="put-${t}"]`);
    if (t === "carrot" || t === "hat") {
      const m = await page.evaluate((n) => { const r = document.querySelector('[data-cut="man-3"]').getBoundingClientRect(); const k = r.width / 2249; const at = { carrot: [1119, 568], hat: [1122, 430] }[n]; return { x: r.left + at[0] * k, y: r.top + (at[1] - 470) * k }; }, t);
      await drag({ x: a.x, y: a.y }, { x: m.x + 6, y: m.y + 6 }, { steps: 20, at: { 0.6: () => shot(`carry-${t}`) } });
    } else await page.getByTestId(`put-${t}`).click();
    await wait(650);
  }
  await wait(600); await shot("cheer"); await wait(1500); await shot("done");
  await page.getByTestId("read").click(); await letter();
}
