// 글 원문(src/writing/*.md)을 화면에 쓸 덩어리로 나눈다. 빈 줄이 문단을 가른다.
export function blocks(text) {
  // 닫는 ’ ” % )와 조사 사이에서 줄이 갈리지 않게 붙임 글자를 넣는다.
  return text.trim().replace(/([’”%)])(?=[가-힣])/g, "$1\u2060").split(/\n{2,}/).map((part) => {
    if (part.startsWith("### ")) return { type: "h3", text: part.slice(4) };
    if (part.startsWith("## ")) return { type: "h2", text: part.slice(3) };
    if (part.startsWith("- ")) return { type: "ul", items: part.split("\n").map((l) => l.replace(/^- /, "")) };
    if (part === "---") return { type: "hr" };
    if (part.startsWith("[[")) return { type: part.slice(2, -2) };
    return { type: "p", text: part };
  });
}
// “1. 제목” 꼴의 작은 제목과 그 아래 문단을 번호로 찾는다.
export function numbered(text) {
  const found = {};
  let now;
  for (const b of blocks(text)) {
    if (b.type === "h3") found[parseInt(b.text)] = now = { title: b.text.replace(/^\d+\.\s*/, ""), body: [] };
    else if (b.type === "h2" || b.type === "hr") now = null;
    else if (b.type === "p") now?.body.push(b.text);
  }
  return found;
}
