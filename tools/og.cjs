// 글과 사례를 공유할 때 나오는 그림을 만든다. 빌드한 결과를 띄운 주소와 playwright가 있어야 한다.
//   node tools/og.cjs http://localhost:4396
const { chromium } = require("playwright");
const { mkdirSync } = require("node:fs");
const { join } = require("node:path");

(async () => {
  const site = process.argv[2];
  const { PATHS } = await import(join(__dirname, "../src/pages.js"));
  const out = join(__dirname, "../public/og");
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const path of PATHS.filter((p) => p !== "/")) {
    await page.goto(site + path);
    await page.addStyleTag({ content: ".bar{display:none!important}.cover{height:630px!important;min-height:0!important}" });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${out}/${path.split("/").pop()}.jpg`, type: "jpeg", quality: 88 });
  }
  await page.goto(site);
  await page.addStyleTag({ content: ".bar,.who{display:none!important}" });
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(__dirname, "../public/og-image.png") });
  await browser.close();
})();
