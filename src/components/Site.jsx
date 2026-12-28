import { Fragment, useEffect, useRef } from "react";
import { track } from "@vercel/analytics";
import { useLang } from "../LangContext";
import { COPY } from "../copy";

export function Link({ children, href, ...props }) {
  const external = href.startsWith("https:");
  return <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...props}>{children}</a>;
}
export function Go({ href, children }) {
  return <Link className="go" href={href}>{children}</Link>;
}
// 줄 사이에 빈칸을 두어야 화면 낭독과 검색에서 낱말이 붙지 않는다.
export function Lines({ of }) {
  return of.map((l, i) => <Fragment key={l}><span className="ln">{l}</span>{i < of.length - 1 ? " " : ""}</Fragment>);
}

function Bar({ kr }) {
  return (
    <>
      <a href="/" className="name">{kr ? "이예찬" : "Yaechan Lee"}</a>
      <a href="/#fde">FDE</a>
      <a href="/#writing">{kr ? "글" : "Writing"}</a>
      <a href="/#work">{kr ? "사례" : "Cases"}</a>
      <a href="/#community">{kr ? "모임" : "Community"}</a>
      <a href="/#contact">{kr ? "연락하기" : "Contact"}</a>
    </>
  );
}
/* 메뉴는 두 색으로 두 벌을 겹쳐 두고, 바탕이 지나가는 높이에 맞춰 한 벌을 자른다.
   그래서 메뉴 글자도 본문처럼 바탕이 지나간 자리부터 색이 바뀐다.
   길게 읽는 부분이 올라오면 글과 겹치지 않게 메뉴를 가린다. */
export function Nav({ page }) {
  const { lang, setLang } = useLang();
  const kr = lang === "kr";
  const bar = useRef(null);
  useEffect(() => {
    let frame = 0;
    const paint = () => {
      frame = 0;
      const h = bar.current.offsetHeight;
      for (const [tone, key] of [["is-pink", "--under"], ["is-wine", "--over"]]) {
        const bands = [...document.querySelectorAll(`.face.${tone}, .cover.${tone}, .not-found.${tone}`)].map((n) => n.getBoundingClientRect()).filter((r) => r.top < h && r.bottom > 0);
        const top = Math.max(0, Math.min(h, ...bands.map((r) => r.top)));
        const bottom = Math.min(h, Math.max(0, ...bands.map((r) => r.bottom)));
        bar.current.style.setProperty(key, `inset(${bands.length ? `${top}px 0 ${h - bottom}px` : "0 0 100%"})`);
      }
    };
    const on = () => { frame ||= requestAnimationFrame(paint); };
    paint();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    const watch = new ResizeObserver(on);
    watch.observe(document.body);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [page]);
  const swap = () => setLang(kr ? "en" : "kr");
  return (
    <header className="bar" ref={bar}>
      <nav aria-label={kr ? "주 메뉴" : "Main navigation"}>
        <Bar kr={kr} />
        <button onClick={swap} aria-label={kr ? "Switch to English" : "한국어로 전환"}>{kr ? "EN" : "KO"}</button>
      </nav>
      <div className="bar-over" aria-hidden="true" inert><Bar kr={kr} /><button tabIndex={-1}>{kr ? "EN" : "KO"}</button></div>
    </header>
  );
}

export function Contact() {
  const { lang } = useLang();
  const c = COPY[lang].me;
  return (
    <section id="contact" className="contact is-wine">
      <h2><Lines of={c.title} /></h2>
      <p>
        <a href="mailto:yclee913@gmail.com" onClick={() => track("contact_click", { intent: "home" })}>yclee913@gmail.com</a>
        <Link href="https://calendly.com/yclee913/15-min-meeting" onClick={() => track("calendly_click", { location: "contact" })}>{c.call}</Link>
      </p>
      <footer>
        <span>© {new Date().getFullYear()} Yaechan Lee</span>
        <Link href="https://www.linkedin.com/in/yaechan-lee/">LinkedIn</Link>
        <Link href="https://github.com/commet">GitHub</Link>
        <Link href="https://www.threads.com/@and__yc">Threads</Link>
        <Link href="https://yakbang.app">{lang === "kr" ? "약방" : "Yakbang"}</Link>
        <Link href={`https://argus.voyage/${lang === "kr" ? "ko" : "en"}`}>Argus</Link>
      </footer>
    </section>
  );
}
