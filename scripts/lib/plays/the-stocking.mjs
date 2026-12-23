export default async function play({ page, shot, wait, drag, centre, letter }) {
  await page.getByTestId("stocking-pull").waitFor(); await wait(1900); await shot("start");
  for (let i = 0; i < 6; i++) {
    const a = await centre('[data-testid="stocking-pull"]'); const k = a.h / 470;
    const from = { x: a.x + 20 * k, y: a.top + 150 * k };
    if (i === 1) await drag(from, { x: from.x + 20, y: from.y - 260 * k });
    else if (i < 1) {
      await drag(from, { x: from.x, y: from.y - 150 * k }, { up: false }); await shot(`pull${i}`);
      await drag({ x: from.x, y: from.y - 150 * k }, { x: from.x, y: from.y - 330 * k }, { steps: 8 });
    } else await page.getByTestId("stocking-pull").click();
    if (i === 2) { await wait(560); await shot("mid"); }
    await wait(1500); await shot(`held${i}`);
    if (i < 5) { await page.getByTestId("stocking-set").click({ position: { x: 40, y: 300 } }); await wait(250); if (i < 2) await shot(`setting${i}`); await wait(1200); if (i % 2 === 0) await shot(`after${i}`); }
  }
  await page.getByTestId("read").click();
  await wait(300); await shot("unrolling");
  await letter();
}
