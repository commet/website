"""제목 글꼴(Gowun Batang Bold)에서 사이트에 쓰는 글자만 뽑는다. 제목이나 글을 고친 뒤 다시 돌린다.

  pip install fonttools brotli
  python3 tools/subset-font.py <GowunBatang-Bold.ttf>

원본은 https://github.com/google/fonts/tree/main/ofl/gowunbatang
"""
import pathlib
import subprocess
import sys

root = pathlib.Path(__file__).resolve().parent.parent
files = [root / "src" / n for n in ("copy.js", "posts.js", "components/CaseStudy.jsx", "components/Article.jsx")]
files += (root / "src/writing").glob("*.md")
used = set("".join(f.read_text(encoding="utf-8") for f in files))
used |= {chr(c) for c in range(0x20, 0x7F)}
text = "".join(sorted(c for c in used if c >= " "))
subprocess.run([
    sys.executable, "-m", "fontTools.subset", sys.argv[1], f"--text={text}", "--flavor=woff2",
    "--layout-features=*", f"--output-file={root / 'public/fonts/gowun-batang-site.woff2'}",
], check=True)
print(len(text), "글자")
