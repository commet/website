// 글과 사례 쪽의 머리.
export default function Cover({ tone, title, children }) {
  return (
    <header className={`cover is-${tone}`}>
      <h1>{title}</h1>
      <div>{children}</div>
    </header>
  );
}
