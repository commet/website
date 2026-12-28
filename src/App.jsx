import { lazy, Suspense, useEffect } from "react";
import { Analytics } from "@vercel/analytics/react";
import { LangProvider, useLang } from "./LangContext";
import { Nav } from "./components/Site";
import { pageOf } from "./pages";
import Home from "./components/Home";
const CaseStudy = lazy(() => import("./components/CaseStudy"));
const Article = lazy(() => import("./components/Article"));
function Page({ pathname }) {
  const { lang } = useLang();
  const { path, caseId, post, title } = pageOf(pathname);
  useEffect(() => {
    // The browser may resolve an incoming section link before React mounts it.
    if (path !== "/") return;
    const target = window.location.hash.slice(1);
    if (target) document.getElementById(target)?.scrollIntoView({ behavior: "instant" });
  }, [path]);
  const name = title(lang === "kr");
  useEffect(() => { document.title = name; }, [name]);
  return (
    <>
      <a className="skip-link" href="#main">
        {lang === "kr" ? "본문으로 건너뛰기" : "Skip to content"}
      </a>
      <Nav page={path} />
      <main id="main">
        {caseId || post ? (
          <Suspense
            fallback={
              <div className="route-loading is-pink" role="status">
                {lang === "kr"
                  ? "내용을 불러오고 있습니다."
                  : "Loading."}
              </div>
            }
          >
            {caseId ? <CaseStudy id={caseId} /> : <Article slug={post.slug} />}
          </Suspense>
        ) : path === "/" ? (
          <Home />
        ) : (
          <section className="not-found is-pink">
            <h1>
              {lang === "kr"
                ? "이 페이지를 찾을 수 없습니다."
                : "This page could not be found."}
            </h1>
            <a href="/">{lang === "kr" ? "홈으로 돌아가기" : "Return home"}</a>
          </section>
        )}
      </main>
      <Analytics />
    </>
  );
}
export default function App({ pathname }) {
  return (
    <LangProvider>
      <Page pathname={pathname} />
    </LangProvider>
  );
}
