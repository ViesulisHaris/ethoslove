export default async function play({ page, shot, wait, drag, letter, w, h, reduce }) {
  await page.getByTestId("sky").waitFor(); await wait(2200); await shot("dark");
  if (reduce) { for (let i = 0; i < 3; i++) { await page.getByTestId("sky").click(); await wait(300); } }
  else {
    await drag({ x: w * 0.05, y: h * 0.3 }, { x: w * 0.95, y: h * 0.24 }, { steps: 40, ms: 16 }); await wait(400); await shot("one");
    await drag({ x: w * 0.95, y: h * 0.36 }, { x: w * 0.03, y: h * 0.4 }, { steps: 40, ms: 16 }); await wait(300); await shot("two");
    await drag({ x: w * 0.05, y: h * 0.16 }, { x: w * 0.95, y: h * 0.2 }, { steps: 40, ms: 16 });
  }
  await wait(900); await shot("full");
  await page.getByTestId("read").waitFor(); await wait(2600); await shot("line");
  await page.getByTestId("read").click(); await letter();
}
