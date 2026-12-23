export default async function play({ page, shot, wait, drag, centre, letter, reduce }) {
  await page.getByTestId("piece-box").waitFor(); await wait(2300); await shot("table");
  const homeAt = async (id, cols, rows, w, h, k, ox, oy) => ({ x: ox + (1200 - w / 2 + ((id % cols) + .5) * w / cols) * k, y: oy + (612 - h / 2 + (Math.floor(id / cols) + .5) * h / rows) * k });
  const box = await centre('[data-testid="piece-box"]'); const k = box.w / 308; const ox = box.x - 1200 * k, oy = box.y - 1297 * k;
  const ids = [7, 3, 1, 8, 5, 6]; let i = 0;
  for (const id of ids) {
    const sel = `[data-testid="piece-${id}-hold"]`;
    if (reduce || i === 3) await page.locator(sel).click();
    else { const a = await centre(sel); const b = await homeAt(id, 3, 4, 510, 638, k, ox, oy); await drag({ x: a.x, y: a.y }, { x: b.x + 14 * k, y: b.y - 12 * k }, { at: i === 0 ? { 0.6: () => shot("drag") } : undefined }); }
    await page.locator(`[data-testid="piece-${id}"][data-home="true"]`).waitFor({ state: "attached" });
    if (i === 2) { await wait(200); await shot("half"); } i++;
  }
  await wait(1800); await shot("missing");
  if (reduce) await page.getByTestId("piece-box").click(); else await drag({ x: box.x, y: box.y }, { x: box.x + 190 * k, y: box.y }, { at: { 0.6: () => shot("slide") } });
  await wait(1500); await shot("open");
  const l = await centre('[data-testid="piece-last-hold"]'); const h = await homeAt(4, 3, 4, 510, 638, k, ox, oy);
  if (reduce) await page.getByTestId("piece-last-hold").click(); else await drag({ x: l.x, y: l.y }, { x: h.x - 10 * k, y: h.y + 16 * k }, { at: { 0.7: () => shot("last") } });
  await wait(700); await shot("gleam"); await wait(1700); await shot("done");
  await page.getByTestId("read").click(); await letter();
}
