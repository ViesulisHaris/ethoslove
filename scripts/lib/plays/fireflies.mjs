export default async function play({ page, shot, wait, drag, centre, letter, reduce }) {
  await page.getByTestId("fly-lid").waitFor(); await wait(2200); await shot("lid");
  const j = await centre('[data-testid="fly-lid"]'); const k = j.w / 296; const mouth = { x: j.x, y: j.y - 60 * k };
  if (reduce) await page.getByTestId("fly-lid").click(); else await drag({ x: j.x, y: j.y - 60 * k }, { x: j.x + 90 * k, y: j.y - 220 * k }, { at: { 0.4: () => shot("lidup") } });
  await page.getByTestId("fly-0").waitFor(); await wait(1700); await shot("open");
  for (const i of [0, 1, 2, 3, 4, 5]) {
    const b = await centre(`[data-testid="fly-${i}"]`);
    if (reduce || i % 2) await page.mouse.click(b.x, b.y); else await drag({ x: b.x, y: b.y }, { x: mouth.x + 10, y: mouth.y - 20 * k }, { at: i === 0 ? { 0.5: () => shot("carry") } : undefined });
    await wait(i === 1 || i === 4 ? 2300 : 1100); if (i === 1 || i === 4 || i === 0) await shot(`in${i}`);
  }
  await page.getByTestId("fly-jar").waitFor(); await wait(2200); await shot("full");
  if (reduce) await page.getByTestId("fly-jar").click(); else await drag({ x: j.x, y: j.y + 100 * k }, { x: j.x, y: j.y - 60 * k });
  await wait(1100); await shot("rise"); await wait(1200); await shot("rise2"); await page.getByTestId("read").waitFor(); await wait(1500); await shot("name");
  await page.getByTestId("read").click(); await letter();
}
