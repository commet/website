// 빌드한 뒤 쪽마다 글이 들어 있는 HTML을 만든다.
// 검색, 링크 미리보기, AI가 자바스크립트 없이도 제목과 본문을 읽는다.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";
import { PATHS, pageOf } from "../src/pages.js";

const SITE = "https://yclee.today";
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
try {
  const { render, summary } = await vite.ssrLoadModule("/src/prerender.jsx");
  const shell = await readFile("dist/index.html", "utf8");
  for (const path of PATHS) {
    const { post, caseId, title, description } = pageOf(path);
    const body = await render(path);
    if (!shell.includes('<div id="root"></div>')) throw new Error("index.html에 #root 가 없습니다");
    let html = shell.replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
    if (path !== "/") {
      const text = post ? `${description}. ${summary(post.slug)}` : description;
      const set = (pattern, value) => { if (!pattern.test(html)) throw new Error(`index.html에 ${pattern} 이 없습니다`); html = html.replace(pattern, (_, a, b) => a + escape(value) + b); };
      set(/(<title>)[^<]*(<\/title>)/, title(true));
      set(/(name="description"\s+content=")[^"]*(")/, text);
      set(/(property="og:title"\s+content=")[^"]*(")/, post ? post.title : title(true));
      set(/(property="og:description"\s+content=")[^"]*(")/, text);
      set(/(property="og:url"\s+content=")[^"]*(")/, SITE + path);
      set(/(property="og:type"\s+content=")[^"]*(")/, "article");
      set(/(rel="canonical"\s+href=")[^"]*(")/, SITE + path);
      set(/(property="og:image"\s+content=")[^"]*(")/, `${SITE}/og/${post ? post.slug : caseId}.jpg`);
      set(/(property="og:image:alt"\s+content=")[^"]*(")/, post ? post.title : title(true));
      if (post) html = html.replace("</head>", () => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: post.title, description: text, inLanguage: "ko", author: { "@type": "Person", name: "이예찬", url: SITE }, mainEntityOfPage: SITE + path }).replace(/</g, "\\u003c")}</script></head>`);
    }
    const dir = `dist${path === "/" ? "" : path}`;
    await mkdir(dir, { recursive: true });
    await writeFile(`${dir}/index.html`, html);
  }
  console.log(`${PATHS.length}쪽을 만들었습니다.`);
} finally {
  await vite.close();
}
