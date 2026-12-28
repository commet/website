"""사이트에 쓰는 글자만 뽑아 글꼴 두 개를 가볍게 만든다. 제목이나 글을 고친 뒤 다시 돌린다.

  pip install fonttools brotli
  python3 tools/subset-font.py <GowunBatang-Bold.ttf> <PretendardVariable.woff2>

원본은 https://github.com/google/fonts/tree/main/ofl/gowunbatang 와
https://github.com/orioncactus/pretendard 의 PretendardVariable.
글꼴에 없는 글자가 생기면 npm test 가 알려 준다.
"""
import pathlib
import subprocess
import sys
import tempfile

root = pathlib.Path(__file__).resolve().parent.parent
files = [f for f in (root / "src").rglob("*") if f.suffix in (".js", ".jsx", ".md")]
used = set("".join(f.read_text(encoding="utf-8") for f in files))
used |= {chr(c) for c in range(0x20, 0x7F)}
text = "".join(sorted(c for c in used if c >= " "))
out = root / "src/fonts"


def subset(source, name):
    subprocess.run([
        sys.executable, "-m", "fontTools.subset", source, f"--text={text}", "--flavor=woff2",
        "--layout-features=*", f"--output-file={out / name}",
    ], check=True)


subset(sys.argv[1], "gowun-batang-site.woff2")
with tempfile.TemporaryDirectory() as tmp:
    narrow = f"{tmp}/pretendard.ttf"
    subprocess.run([sys.executable, "-m", "fontTools.varLib.instancer", sys.argv[2], "wght=400:800", "-o", narrow], check=True)
    subset(narrow, "pretendard-site.woff2")
(root / "tools/font-letters.txt").write_text(text, encoding="utf-8")
print(len(text), "글자")
