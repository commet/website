import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { PATHS, pageOf } from "../src/pages.js";
import { POSTS, SHELVES } from "../src/posts.js";

const at = (path) => new URL(`../${path}`, import.meta.url);

test("글 목록, 본문 파일, 첫 화면 묶음이 서로 맞는다", () => {
  const slugs = POSTS.map((p) => p.slug).sort();
  assert.deepEqual(readdirSync(at("src/writing")).map((f) => f.replace(/\.md$/, "")).sort(), slugs);
  assert.deepEqual(SHELVES.flatMap((s) => s.slugs).sort(), slugs);
});
test("모든 쪽이 사이트맵에 있고 공유 그림과 설명을 갖는다", () => {
  const sitemap = readFileSync(at("public/sitemap.xml"), "utf8");
  for (const path of PATHS) {
    assert.ok(sitemap.includes(`<loc>https://yclee.today${path}</loc>`), path);
    if (path === "/") continue;
    assert.ok(existsSync(at(`public/og/${path.split("/").pop()}.jpg`)), path);
    assert.ok(pageOf(`${path}/`).description, path);
  }
});
test("없는 주소는 어느 쪽으로도 읽지 않는다", () => {
  const { post, caseId } = pageOf("/writing/none");
  assert.equal(post, undefined);
  assert.equal(caseId, undefined);
});
test("쓰인 글자가 모두 글꼴에 들어 있다", () => {
  const letters = new Set(readFileSync(at("tools/font-letters.txt"), "utf8"));
  const files = readdirSync(at("src"), { recursive: true }).filter((f) => /\.(jsx?|md)$/.test(f));
  const missing = new Set(files.flatMap((f) => [...readFileSync(at(`src/${f}`), "utf8")]).filter((c) => c >= " " && !letters.has(c)));
  assert.deepEqual([...missing], [], "tools/subset-font.py 를 다시 돌린다");
});
