export default async function play({ page, shot, wait, drag, centre, letter, reduce }) {
  const c = page.getByTestId("print-coupon"); await c.waitFor(); await wait(2200); await shot("book");
  const n = 4;
  for (let i = 0; i < n; i++) {
    await c.waitFor(); const b = await centre('[data-testid="print-coupon"]'); const k = b.h / 1080;
    await page.mouse.click(b.x, b.y + 200 * k); await page.getByTestId("print-back").waitFor(); await wait(800); if (i < 2) await shot(`lean${i}`);
    await page.getByTestId("print-back").click({ position: { x: 30, y: 200 } }); await wait(700); if (i === 0) await shot("seen");
    if (reduce || i === 2) await page.mouse.click(b.x, b.y - 100 * k);
    else await drag({ x: b.x, y: b.y - 150 * k }, { x: b.x + 60 * k, y: b.y + 300 * k }, { at: i === 0 ? { 0.3: () => shot("holding"), 0.75: () => shot("torn") } : undefined });
    await wait(600); if (i === 0 || i === 3) await shot(`stamp${i}`); await wait(1300); if (i < 3) await shot(`after${i}`);
  }
  await page.getByTestId("read").waitFor(); await wait(1900); await shot("empty");
  await page.getByTestId("read").click(); await letter();
}
