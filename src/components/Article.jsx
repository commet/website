import { useState } from "react";
import { useLang } from "../LangContext";
import { blocks } from "../markdown";
import { POSTS } from "../posts";
import Cover from "./Cover";
import { Contact, Link } from "./Site";

const TEXTS = import.meta.glob("../writing/*.md", { query: "?raw", import: "default", eager: true });

const prerequisites = ["서류 양식과 코드 정리", "담당자 승인 기준 합의", "업무 시스템 등록 방식 협의"];
const tasks = ["서류 판독", "원문 대조", "주문 등록"];
const views = [
  {
    who: "대표",
    title: "지금 내려야 할 결정",
    notes: ["먼저 자동화할 서류", "사람이 확인할 기준", "자동 등록을 허용할 범위"],
  },
  {
    who: "DT",
    title: "열어야 할 필드와 인터페이스",
    notes: ["메일 접수 경로와 읽을 필드", "원문과 등록 값의 비교 규칙", "주문 등록 인터페이스와 권한"],
  },
  {
    who: "현업",
    title: "재입력이 줄고 승인만 남는다",
    notes: ["손으로 옮겨 적던 값이 미리 입력됨", "원문과 다른 값만 확인", "담당자는 승인만 진행"],
  },
];

function AxMap() {
  const [selected, setSelected] = useState(0);
  const view = views[selected];
  return (
    <figure className="ax-map">
      <div className="ax-map-head">
        <div>
          <p>{view.who}에게 보이는 내용</p>
          <h3 aria-live="polite">{view.title}</h3>
        </div>
        <div className="ax-map-views" role="group" aria-label="보는 사람 선택">
          {views.map((v, i) => (
            <button key={v.who} aria-pressed={i === selected} onClick={() => setSelected(i)}>
              {v.who}
            </button>
          ))}
        </div>
      </div>
      <ol className="ax-map-flow">
        {tasks.map((task, i) => (
          <li key={task}>
            <div className="ax-map-pre">
              <span>선결과제</span>
              {prerequisites[i]}
            </div>
            <div className="ax-map-task">
              <span>AI 과제</span>
              <strong>{task}</strong>
              <p>{view.notes[i]}</p>
            </div>
          </li>
        ))}
      </ol>
      <figcaption>
        실제 회사의 AX 지도는 공개할 수 없어, 수출입 서류 업무를 예로 단순하게 다시 그렸습니다.
      </figcaption>
    </figure>
  );
}

// 글에 나온 수치만 막대로 그린다. on 은 FDE 줄이다.
const CHARTS = {
  "chart-pay": {
    caption: "직무별 연봉. 개발자를 100으로 놓은 값이고 급여 공시 의무가 있는 미국 기준입니다.",
    unit: "",
    groups: [{ rows: [["FDE", 100, "on"], ["개발자", 100], ["Professional Service", 70], ["Customer Success", 60]] }],
  },
  "chart-review": {
    caption: "같은 회사가 낸 개발자 공고와 FDE 공고를 비교한 값입니다.",
    unit: "%",
    groups: [
      { name: "코드 리뷰를 요구한 공고", rows: [["FDE", 7, "on"], ["개발자", 20]] },
      { name: "프로토타입을 요구한 공고", rows: [["FDE", 65, "on"], ["개발자", 34]] },
    ],
  },
};

function Bars({ caption, unit, groups }) {
  return (
    <figure className="bars">
      {groups.map(({ name, rows }) => (
        <div key={caption + name}>
          {name && <p>{name}</p>}
          <dl>
            {rows.map(([label, value, on]) => (
              <div key={label} data-on={on ? "" : undefined}>
                <dt>{label}</dt>
                <dd><i style={{ width: `${value}%` }} /><b>{value}{unit}</b></dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

// “제목: https://…” 꼴의 줄은 제목에 링크를 건다.
function Item({ text }) {
  const m = text.match(/^(.*): (https:\/\/\S+)$/);
  return <li>{m ? <Link href={m[2]}>{m[1]}</Link> : text}</li>;
}

export default function Article({ slug }) {
  const { lang } = useLang();
  const kr = lang === "kr";
  const at = POSTS.findIndex((p) => p.slug === slug);
  const post = POSTS[at];
  const next = [1, 2, 3].map((n) => POSTS[(at + n) % POSTS.length]);
  return (
    <>
      <article lang="ko">
        <Cover tone="wine" title={kr ? post.title : post.en} lang={kr ? undefined : "en"}>
          <p>{kr ? post.note : post.noteEn}</p>
          <p>{kr ? `이예찬, ${post.date}` : `Yaechan Lee, ${post.date.slice(0, 4)}`}</p>
          {!kr && <p>This article is in Korean.</p>}
        </Cover>
        <div className="prose">
          {blocks(TEXTS[`../writing/${slug}.md`]).map((b, i) => {
            if (b.type === "ax-map") return <AxMap key={i} />;
            if (CHARTS[b.type]) return <Bars key={i} {...CHARTS[b.type]} />;
            if (b.type === "hr") return <hr key={i} />;
            if (b.type === "ul") return <ul key={i}>{b.items.map((t) => <Item key={t} text={t} />)}</ul>;
            const Tag = b.type;
            return <Tag key={i}>{b.text}</Tag>;
          })}
        </div>
      </article>
      <nav className="next is-pink" aria-label={kr ? "이어서 읽을 글" : "More writing"}>
        <h2>{kr ? "이어서 읽을 글" : "Read next"}</h2>
        <ul className="titles">
          {next.map((p) => <li key={p.slug}><a href={`/writing/${p.slug}`}><b>{kr ? p.title : p.en}</b><span>{kr ? p.note : `${p.noteEn} (in\u00a0Korean)`}</span></a></li>)}
        </ul>
      </nav>
      <Contact />
    </>
  );
}
