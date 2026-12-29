import { Fragment } from "react";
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

export function Nav() {
  const { lang, setLang } = useLang();
  const kr = lang === "kr";
  return (
    <header className="bar">
      <nav aria-label={kr ? "주 메뉴" : "Main navigation"}>
        <a href="/" className="name">{kr ? "이예찬" : "Yaechan Lee"}</a>
        <a href="/#maps">{kr ? "그림" : "Drawings"}</a>
        <a href="/#sheets">{kr ? "양식" : "Forms"}</a>
        <a href="/#writing">{kr ? "글" : "Writing"}</a>
        <a href="/#work">{kr ? "해 온 일" : "Work"}</a>
        <button onClick={() => setLang(kr ? "en" : "kr")} aria-label={kr ? "Switch to English" : "한국어로 전환"}>{kr ? "EN" : "KO"}</button>
      </nav>
    </header>
  );
}

export function Contact() {
  const { lang } = useLang();
  const c = COPY[lang].me;
  return (
    <section id="contact" className="contact wide">
      <h2><Lines of={c.title} /></h2>
      <p>
        <a href="mailto:yclee913@gmail.com" onClick={() => track("contact_click", { intent: "home" })}>yclee913@gmail.com</a>
        <Link className="btn" href="https://calendly.com/yclee913/15-min-meeting" onClick={() => track("calendly_click", { location: "contact" })}>{c.call}</Link>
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
