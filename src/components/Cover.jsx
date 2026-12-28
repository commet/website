// 글과 사례 쪽의 머리.
export default function Cover({ tone, title, lang, children }) {
  return (
    <header lang={lang} className={`cover is-${tone}`}>
      <h1>{title}</h1>
      <div>{children}</div>
    </header>
  );
}
