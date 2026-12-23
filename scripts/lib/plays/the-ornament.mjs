export default async function play({ page, shot, wait, drag, centre, letter }) {
  await page.getByTestId("ornament-lift").waitFor();
  await wait(1900); await shot("box");
  const a = await centre('[data-testid="ornament-lift"]');
  const k = a.w / 492; const up = 700 * k;
  await drag({ x: a.x, y: a.y }, { x: a.x, y: a.y - up }, { at: { 0.55: () => shot("lifting") } });
  await wait(500); await shot("hung-dark");
  await page.getByTestId("ornament-turn").waitFor();
  await wait(1500); await shot("lit");
  const b = await centre('[data-testid="ornament-turn"]');
  await drag({ x: b.x + b.w * 0.3, y: b.y + 20 }, { x: b.x - b.w * 0.35, y: b.y + 20 }, { ms: 20 });
  await wait(300); await shot("turning");
  await drag({ x: b.x + b.w * 0.3, y: b.y + 20 }, { x: b.x - b.w * 0.35, y: b.y + 20 });
  await wait(900); await shot("back");
  await drag({ x: b.x + b.w * 0.3, y: b.y + 20 }, { x: b.x - b.w * 0.35, y: b.y + 20 });
  await page.getByTestId("read").waitFor();
  await wait(1800); await shot("read");
  await page.getByTestId("read").click();
  await letter();
}
