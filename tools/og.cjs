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
    // 글자 아래에 첫 화면과 같은 점을 깐다.
    await page.addStyleTag({ content: `.bar{display:none!important}
      .cover{position:relative;height:630px!important;max-width:none!important;padding:84px 80px 0!important}
      .cover h1{font-size:68px!important;max-width:15em}.cover p{font-size:28px!important}
      .cover::after{content:"";position:absolute;inset:auto 80px 64px;height:104px;background:radial-gradient(circle at 13px 13px,#ffb800 9px,transparent 9.7px) 0 0/26px 104px no-repeat,radial-gradient(circle,#cfcfca 4px,transparent 4.7px) 0 0/26px 26px}` });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${out}/${path.split("/").pop()}.jpg`, type: "jpeg", quality: 88 });
  }
  await page.goto(site);
  await page.addStyleTag({ content: ".steps,.bar a:not(.name),.bar button,.hint{display:none!important}.scene{width:400px!important}.scene h1{font-size:51px!important}.scene p{font-size:21px!important}" });
  await page.waitForTimeout(2600);
  await page.screenshot({ path: join(__dirname, "../public/og-image.png") });
  await browser.close();
})();
