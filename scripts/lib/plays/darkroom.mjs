export default async function play({ page, shot, wait, drag, centre, letter, reduce }) {
  await page.getByTestId("dark-tray").waitFor(); await wait(2200); await shot("blank");
  const a = await centre('[data-testid="dark-tray"]'); const k = a.w / 640;
  const phase = () => page.getByTestId("darkroom").getAttribute("data-phase");
  for (let i = 0; i < 3; i++) {
    const wide = 190 * k;
    if (reduce || i === 2) { for (let j = 0; j < 6 && (await phase()) !== "there"; j++) { await page.getByTestId("dark-tray").click(); await wait(950); } }
    else for (let j = 0; j < 9 && (await phase()) !== "there"; j++) {
      const s = j % 2 ? -1 : 1;
      await drag({ x: a.x - s * wide * .8, y: a.y }, { x: a.x + s * wide * .8, y: a.y }, { steps: 40, ms: 13, at: i === 0 && (j === 1 || j === 3) ? { 0.9: () => shot(`dev${j}`) } : undefined });
      await wait(60);
    }
    await wait(700); if (i !== 1) await shot(`there${i}`);
    if (i === 0 && !reduce) await drag({ x: a.x, y: a.y }, { x: a.x - 60 * k, y: a.y - 420 * k }, { at: { 0.4: () => shot("lift"), 0.95: () => shot("lift2") } });
    else await page.getByTestId("dark-tray").click();
    await wait(1500); await shot(`hung${i}`);
  }
  await wait(1300); await shot("cord");
  const c = await centre('[data-testid="dark-cord"]');
  if (reduce) await page.getByTestId("dark-cord").click(); else await drag({ x: c.x, y: c.y + 40 * k }, { x: c.x, y: c.y + 190 * k }, { at: { 0.4: () => shot("pull") } });
  await wait(1900); await shot("lit");
  await page.getByTestId("dark-look-1").click(); await wait(800); await shot("look"); await page.getByTestId("dark-close").click(); await wait(700);
  await page.getByTestId("read").click(); await letter();
}
