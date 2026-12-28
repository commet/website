import { prerender } from "react-dom/static";
import App from "./App";
import { blocks } from "./markdown";

const TEXTS = import.meta.glob("./writing/*.md", { query: "?raw", import: "default", eager: true });

export async function render(pathname) {
  const { prelude } = await prerender(<App pathname={pathname} />);
  return new Response(prelude).text();
}

// 글의 첫 문단들에서 130자 안팎까지 문장 단위로 잘라 설명으로 쓴다.
export function summary(slug) {
  const text = blocks(TEXTS[`./writing/${slug}.md`]).filter((b) => b.type === "p").map((b) => b.text).join(" ").replace(/\u2060|\n/g, (c) => (c === "\n" ? " " : ""));
  let out = "";
  for (const s of text.match(/[^.!?]+[.!?]+[”’)]*\s*/g) || [text]) {
    if (out && (out + s).length > 130) break;
    out += s;
  }
  return out.trim();
}
