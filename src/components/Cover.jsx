// 글과 사례 쪽의 머리.
export default function Cover({ wide, title, lang, children }) {
  return (
    <header lang={lang} className={wide ? "cover is-case" : "cover"}>
      <h1>{title}</h1>
      <div>{children}</div>
    </header>
  );
}
