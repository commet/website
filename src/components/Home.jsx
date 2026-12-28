import { useEffect, useRef } from "react";
import { useLang } from "../LangContext";
import { COPY } from "../copy";
import { POSTS, SHELVES } from "../posts";
import { Contact, Go, Lines, Link } from "./Site";
import "./Home.css";

// 글자는 창에 고정하고 색 바탕만 밀어 올린다. 바탕이 지나간 자리에서 말이 바뀐다.
// 분홍은 처음 들은 말, 와인은 풀어낸 말이다. 같은 색이 잇따르면 경계가 사라져 두 장면의 글이 섞여 보인다.
function Face({ tone, first, id, name, label, children }) {
  return (
    <section id={id} className={`face is-${tone}${first ? " face-first" : ""}${name ? ` face-${name}` : ""}`} aria-label={label}>
      <div className="face-in">{children}</div>
    </section>
  );
}
// 고정된 글자 속 단추로 키보드가 옮겨 가면 그 바탕이 창을 채우는 자리로 간다.
function useFocusFace(root) {
  useEffect(() => {
    const node = root.current;
    const onFocus = (e) => {
      const face = e.target.closest(".face");
      if (!face || !e.target.matches(":focus-visible")) return;
      const { top, bottom } = face.getBoundingClientRect();
      if (top > 1 || bottom < window.innerHeight) window.scrollTo({ top: top + window.scrollY, behavior: "instant" });
    };
    node.addEventListener("focusin", onFocus);
    return () => node.removeEventListener("focusin", onFocus);
  }, [root]);
}

export default function Home() {
  const { lang } = useLang();
  const kr = lang === "kr";
  const c = COPY[lang];
  const root = useRef(null);
  useFocusFace(root);
  const { hero, tongue, pairs, fde } = c;
  return (
    <div ref={root} className="home">
      <Face tone="pink" first name="a">
        <h1 className="line line-a"><Lines of={hero.a} /></h1>
        <p className="who">{hero.who}</p>
        <b className="letter" aria-hidden="true">A</b>
      </Face>
      <Face tone="wine" name="b">
        <p className="after">{hero.after}<Go href="/writing/interpreter">{hero.link}</Go></p>
        <p className="line line-b"><Lines of={hero.b} /></p>
        <b className="letter" aria-hidden="true">B</b>
      </Face>

      {[["pink", "from", tongue.said], ["wine", "to", tongue.told]].map(([tone, side, lead]) => (
        <Face key={side} id={side === "from" ? "language" : undefined} tone={tone} name="say">
          <h2>{lead}</h2>
          <dl>
            {tongue.rows.map(({ [side]: [who, word, tail] }) => (
              <div key={who}><dt>{who}</dt><dd><b>‘{word}’</b>{tail}</dd></div>
            ))}
          </dl>
          {side === "to" && <Go href="/writing/no-more-reports">{tongue.link}</Go>}
        </Face>
      ))}

      {pairs.flatMap(({ id, from, to }) => [["pink", from], ["wine", to]].map(([tone, p]) => (
        <Face key={p.label} id={p === from ? id : undefined} tone={tone} name={p.count ? "pair" : "pair is-low"}>
          <h2><span className="ask">{p.label}</span> <span className="word"><Lines of={p.word} /></span></h2>
          {p.count && <b className="count" aria-hidden="true">{p.count}</b>}
          <div className="foot-note">
            <p>{p.body}</p>
            {p.href && <Go href={p.href}>{p.link}</Go>}
          </div>
        </Face>
      )))}

      <Face id="fde" tone="pink" name="pair is-low">
        <h2><span className="ask">{fde.label}</span> <span className="word word-long"><Lines of={fde.word} /></span></h2>
        <div className="foot-note"><p>{fde.body}</p></div>
      </Face>
      <Face tone="wine" name="pair">
        <h2 className="ask">{fde.found}</h2>
        <table>
          <thead><tr><td /><th scope="col">{fde.heads[0]}</th><th scope="col">{fde.heads[1]}</th></tr></thead>
          <tbody>{fde.rows.map(([n, a, b]) => <tr key={n}><th scope="row">{n}</th><td>{a}</td><td>{b}</td></tr>)}</tbody>
        </table>
        <div className="foot-note"><p>{fde.after}</p><Go href="/writing/fde-job-posts">{fde.link}</Go></div>
      </Face>

      <section id="writing" className="plain is-pale">
        <h2>{c.write.title}</h2>
        <div>
          {SHELVES.map((s) => (
            <section key={s.en}>
              <h3>{kr ? s.kr : s.en}</h3>
              <ul className="titles">
                {s.slugs.map((slug) => {
                  const p = POSTS.find((x) => x.slug === slug);
                  return <li key={slug}><a href={`/writing/${slug}`}><b>{kr ? p.title : p.en}</b><span>{kr ? p.note : `${p.noteEn} (in\u00a0Korean)`}</span></a></li>;
                })}
              </ul>
            </section>
          ))}
        </div>
      </section>
      <section id="work" className="plain is-pink">
        <h2>{c.work.title}</h2>
        <ul className="titles">{c.work.rows.map(([n, t, href]) => <li key={n}><a href={href}><b>{n}</b><span>{t}</span></a></li>)}</ul>
      </section>
      <section id="community" className="plain is-pink">
        <h2>{c.meet.title}</h2>
        <ul className="titles">{c.meet.rows.map(([n, t, href]) => <li key={n}>{href ? <Link href={href}><b>{n}</b><span>{t}</span></Link> : <div><b>{n}</b><span>{t}</span></div>}</li>)}</ul>
      </section>
      <Contact />
    </div>
  );
}
