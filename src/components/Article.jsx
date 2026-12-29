import { useState } from "react";
import { useLang } from "../LangContext";
import { blocks } from "../markdown";
import { POSTS } from "../posts";
import Cover from "./Cover";
import { Contact, Link } from "./Site";
import { tie } from "../tie";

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

const PHOTOS = {
  "photo-room": ["/images/home/hackathon-room.webp", "팀별로 모여 앉아 작업하는 해커톤 현장"],
  "photo-talk": ["/images/home/hackathon-talk.webp", "발표자가 화면을 띄우고 발표하는 해커톤 현장"],
};

// 링크드인에 이 글과 함께 올린 그림
const MAPS = {
  "map-1": ["map1", "현장 과제 32개, 한 장의 업무 지도"],
  "map-2": ["map2", "B/L(선하증권), 경영 질문 7개의 수렴점"],
  "map-3": ["map3", "공통 데이터 모델 위에서 일하는 AI 에이전트"],
};

function Drawing({ file, name }) {
  return (
    <figure className="photo">
      <a href={`/maps/${file}.webp`}><img src={`/maps/${file}.webp`} alt={name} loading="lazy" width="1600" height="900" /></a>
      <figcaption>{name}. 보안을 고려해 예시로 표현했습니다. 누르면 크게 볼 수 있습니다.</figcaption>
    </figure>
  );
}

// 글에 나온 수치만 점으로 그린다. on 은 FDE 줄이다.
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

// 점은 한 줄에 20개씩 다섯 줄이다. 꽉 찬 줄과 모자란 마지막 줄을 나눠 칠한다.
const fill = (n) => {
  const full = Math.floor(n / 20);
  return [`inset(0 0 ${100 - full * 20}% 0)`, `inset(${full * 20}% ${100 - (n % 20) * 5}% ${80 - full * 20}% 0)`].slice(n < 20 ? 1 : 0, n % 20 ? 2 : 1);
};

function Dots({ caption, unit, groups }) {
  return (
    <figure className="dots">
      {groups.map(({ name, rows }) => (
        <div key={caption + name}>
          {name && <p>{name}</p>}
          <dl>
            {rows.map(([label, value, on]) => (
              <div key={label} data-on={on ? "" : undefined}>
                <dt>{label}</dt>
                <dd><i aria-hidden="true">{fill(value).map((f, n) => <span key={n} style={{ clipPath: f }} />)}</i><b>{value}{unit}</b></dd>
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
        <Cover title={kr ? tie(post.title) : post.en} lang={kr ? undefined : "en"}>
          <p>{kr ? post.note : post.noteEn}</p>
          <p>{kr ? `이예찬, ${post.date}` : `Yaechan Lee, ${post.date.slice(0, 4)}`}</p>
          {!kr && <p>This article is in Korean.</p>}
        </Cover>
        <div className="prose">
          {blocks(TEXTS[`../writing/${slug}.md`]).map((b, i) => {
            if (b.type === "ax-map") return <AxMap key={i} />;
            if (CHARTS[b.type]) return <Dots key={i} {...CHARTS[b.type]} />;
            if (MAPS[b.type]) return <Drawing key={i} file={MAPS[b.type][0]} name={MAPS[b.type][1]} />;
            if (PHOTOS[b.type]) return <figure key={i} className="photo"><img src={PHOTOS[b.type][0]} alt={PHOTOS[b.type][1]} loading="lazy" width="864" height="504" /></figure>;
            if (b.type === "hr") return <hr key={i} />;
            if (b.type === "ul") return <ul key={i}>{b.items.map((t) => <Item key={t} text={t} />)}</ul>;
            const Tag = b.type;
            return <Tag key={i}>{b.text}</Tag>;
          })}
        </div>
      </article>
      <nav className="next" aria-label={kr ? "이어서 읽을 글" : "More writing"}>
        <h2>{kr ? "이어서 읽을 글" : "Read next"}</h2>
        <ul className="titles">
          {next.map((p) => <li key={p.slug}><a href={`/writing/${p.slug}`}><b>{kr ? tie(p.title) : p.en}</b><span>{kr ? p.note : `${p.noteEn} (in\u00a0Korean)`}</span></a></li>)}
        </ul>
      </nav>
      <Contact />
    </>
  );
}
