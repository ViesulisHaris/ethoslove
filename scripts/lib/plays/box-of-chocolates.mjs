export default async function play({ page, shot, wait, drag, centre, letter, reduce }) {
  await page.getByTestId("choc-lid").waitFor(); await wait(2100); await shot("lid");
  const a = await centre('[data-testid="choc-lid"]'); const k = a.w / 708;
  if (reduce) await page.getByTestId("choc-lid").click();
  else await drag({ x: a.x, y: a.y + 60 * k }, { x: a.x + 40 * k, y: a.y - 300 * k }, { at: { 0.55: () => shot("lift") } });
  await wait(1900); await shot("open");
  for (const i of [2, 1, 4, 0, 3, 5]) {
    const b = await centre(`[data-testid="choc-${i}"]`);
    if (i === 1) await drag({ x: b.x, y: b.y }, { x: b.x - 60 * k, y: b.y - 90 * k }); else await page.getByTestId(`choc-${i}`).click();
    await wait(i === 2 ? 2300 : 900); if (i !== 0) await shot(`held${i}`);
    await page.getByTestId("choc-bite").click({ position: { x: 50, y: 300 } }); await wait(520); if (i !== 0) await shot(`bitten${i}`);
    await page.locator(`[data-held="${i}"]`).waitFor({ state: "detached" }); await wait(250);
    if (i === 4) await shot("half");
  }
  await wait(900); await shot("empty");
  await page.getByTestId("read").click(); await letter();
}
