export default async function play({ page, shot, wait, drag, centre, letter, reduce }) {
  await page.getByTestId("cracker-pull").waitFor(); await wait(2300); await shot("whole");
  const a = await centre('[data-testid="cracker-pull"]'); const k = a.w / 740;
  if (reduce) await page.getByTestId("cracker-pull").click();
  else {
    const from = { x: a.x + 240 * k, y: a.y + 35 * k };
    await drag(from, { x: from.x + 110 * k, y: from.y + 14 * k }); await wait(900); await shot("again");
    await drag(from, { x: from.x + 215 * k, y: from.y + 24 * k }, { at: { 0.78: () => shot("strain") } });
    await shot("bang"); await wait(300); await shot("fly");
  }
  await page.getByTestId("cracker-crown").waitFor(); await wait(900); await shot("fallen");
  const c = await centre('[data-testid="cracker-crown"]');
  if (reduce) await page.getByTestId("cracker-crown").click();
  else { await drag({ x: c.x, y: c.y }, { x: c.x, y: c.y - 300 * k }, { at: { 0.5: () => shot("lift") } }); }
  await wait(1500); await shot("worn"); await wait(1500);
  await page.getByTestId("cracker-slip").click(); await wait(900); await shot("joke");
  await page.getByTestId("cracker-joke").click({ position: { x: 30, y: 200 } }); await wait(1000); await shot("answer");
  await page.getByTestId("cracker-joke").click({ position: { x: 30, y: 200 } }); await wait(1300); await shot("roll");
  await page.getByTestId("read").click(); await letter();
}
