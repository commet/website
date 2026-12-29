import { useEffect, useRef, useState } from "react";
import { useLang } from "../LangContext";
import { COPY } from "../copy";
import { POSTS, SHELVES } from "../posts";
import { startFilm } from "../film";
import { tie } from "../tie";
import { Contact, Go, Lines } from "./Site";
import "./Home.css";

function Film({ c }) {
  const box = useRef(null);
  const film = useRef(null);
  useEffect(() => {
    const el = box.current;
    film.current = startFilm({ film: el, canvas: el.querySelector("canvas"), captions: [...el.querySelectorAll(".scene")], steps: [...el.querySelectorAll(".steps button")], words: c.words });
    return () => film.current.stop();
  }, [c]);
  return (
    <div className="film" ref={box}>
      <div className="pin">
        <canvas aria-hidden="true" />
        {c.scenes.map((s, i) => {
          const Title = i ? "h2" : "h1";
          return (
            <div className="scene" key={s.name}>
              <Title><Lines of={s.title} /></Title>
              <p>{s.text}</p>
              {s.hint && <p className="hint">{s.hint}</p>}
            </div>
          );
        })}
        <nav className="steps" aria-label={c.steps}>
          {c.scenes.map((s, i) => <button key={s.name} aria-label={s.name} title={s.name} onClick={() => film.current.go(i)}><i /></button>)}
        </nav>
      </div>
    </div>
  );
}

function Maps({ c }) {
  const [on, setOn] = useState(0);
  const [state, setState] = useState("paused");
  const video = useRef(null);
  const toggle = () => (video.current.paused ? video.current.play().catch(() => {}) : video.current.pause());
  // 화면에 들어오면 재생하고, 나가면 멈춘다. 움직임을 줄인 설정에서는 직접 눌러야 재생한다.
  useEffect(() => {
    const v = video.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watch = new IntersectionObserver(([e]) => (!e.isIntersecting ? v.pause() : v.ended || v.play().catch(() => {})), { threshold: 0.4 });
    watch.observe(v);
    return () => watch.disconnect();
  }, [on]);
  return (
    <section id="maps" className="maps wide">
      <h2>{c.title}</h2>
      <p className="lead">{c.text}</p>
      <div className="view" tabIndex="0" role="group" aria-label={c.rows[on][0]}>
        <video key={on} ref={video} src={`/maps/map${on + 1}.mp4`} poster={`/maps/map${on + 1}.webp`} aria-label={c.rows[on][0]} width="1600" height="900" muted playsInline preload="none"
          onClick={toggle} onPlay={() => setState("playing")} onPause={() => setState("paused")} onEnded={() => setState("ended")} />
      </div>
      <p className="play"><span>{c.drag}</span><button onClick={toggle}>{c[state]}</button></p>
      <ul>
        {c.rows.map(([title, how], i) => (
          <li key={title}>
            <button aria-pressed={i === on} onClick={() => { setOn(i); setState("paused"); }}><b>{title}</b><span>{how}</span></button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Sheets({ c }) {
  const [done, setDone] = useState({});
  const copy = async (i, [name, parts]) => {
    let ok = true;
    try { await navigator.clipboard.writeText(`${name}\n\n${parts.map((p) => `${p}: `).join("\n")}\n`); } catch { ok = false; }
    setDone({ i, ok });
  };
  return (
    <section id="sheets" className="sheets">
      <div className="wide">
        <h2>{c.title}</h2>
        <p className="lead">{c.text}</p>
        <ul>
          {c.rows.map((r, i) => (
            <li key={r[0]}>
              <h3>{r[0]}</h3>
              <ul>{r[1].map((p) => <li key={p}>{p}</li>)}</ul>
              <button onClick={() => copy(i, r)} aria-label={`${r[0]}, ${c.copy}`}>{done.i === i ? (done.ok ? c.done : c.fail) : c.copy}</button>
            </li>
          ))}
        </ul>
        <p className="sr" role="status">{done.i === undefined ? "" : `${c.rows[done.i][0]}, ${done.ok ? c.done : c.fail}`}</p>
      </div>
    </section>
  );
}

export default function Home() {
  const { lang } = useLang();
  const kr = lang === "kr";
  const c = COPY[lang];
  const { real, beliefs, works } = c;
  return (
    <div className="home" key={lang}>
      <Film c={c.film} />
      <Maps c={c.maps} />

      <section className="real wide">
        <img src="/images/fsk/control-tower.webp" alt={real.alt} width="2336" height="1000" loading="lazy" />
        <div>
          <h2>{real.title}</h2>
          <p>{real.text}</p>
          <p className="links">{real.links.map(([href, t]) => <Go key={href} href={href}>{t}</Go>)}</p>
        </div>
        <div>
          <table>
            <thead><tr><td />{real.heads.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>{real.rows.map(([n, a, b]) => <tr key={n}><th scope="row">{n}</th><td>{a}</td><td>{b}</td></tr>)}</tbody>
          </table>
          <p className="note">{real.note}</p>
        </div>
      </section>

      <Sheets c={c.sheets} />

      <section className="say wide">
        <blockquote>{c.say}</blockquote>
        <div>
          <h2>{beliefs.title}</h2>
          <ul>{beliefs.rows.map((r) => <li key={r}>{r}</li>)}</ul>
          <Go href="/writing/interpreter">{beliefs.link}</Go>
        </div>
      </section>

      <section id="writing" className="writing wide">
        <h2>{c.write}</h2>
        <div>
          {SHELVES.map((s) => (
            <section key={s.en}>
              <h3>{kr ? s.kr : s.en}</h3>
              <ul className="titles">
                {s.slugs.map((slug) => {
                  const p = POSTS.find((x) => x.slug === slug);
                  return <li key={slug}><a href={`/writing/${slug}`}><b>{kr ? tie(p.title) : p.en}</b><span>{kr ? p.note : `${p.noteEn} (in\u00a0Korean)`}</span></a></li>;
                })}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <section id="work" className="works wide">
        <h2>{works.title}</h2>
        <ul className="shown">
          {works.shown.map((w) => (
            <li key={w.name}>
              <img src={w.img} alt={w.alt} width="1600" height="1000" loading="lazy" />
              <h3>{w.name}</h3>
              <p>{w.text}</p>
              {w.href && <Go href={w.href}>{w.go}</Go>}
            </li>
          ))}
        </ul>
        <ul className="rows">
          {works.rows.map(([name, text, href, go]) => <li key={name}><h3>{name}</h3><p>{text}</p><Go href={href}>{go}</Go></li>)}
        </ul>
      </section>
      <Contact />
    </div>
  );
}
