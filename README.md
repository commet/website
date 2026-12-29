# yclee.today

이예찬의 개인 사이트입니다. FDE와 AX를 알고 싶은 분들이 읽을 글과 사례를 모았습니다.

첫 화면은 「FDE는 고객사에서 무슨 일을 하나요?」라는 질문에 물류기업 프로젝트 하나로 답합니다. 화면을 내리면 점 4,700개가 아홉 장면으로 옮겨 가며 인터뷰부터 인수인계까지 보여 줍니다. 장면의 수와 이름은 링크드인에 공개한 그림 세 장에서 가져왔고, 원본 그림은 그 아래에서 볼 수 있습니다.

## 실행

```sh
npm ci
npm run dev
npm run build   # dist/ 를 만들고, 쪽마다 본문이 든 HTML을 만듭니다
npm run lint
npm test
```

React와 Vite를 씁니다. 한국어가 기본이고 영어로 바꿀 수 있습니다. 글 본문은 한국어로만 있습니다.

## 파일

- `src/copy.js`: 첫 화면의 글(한국어, 영어)
- `src/film.js`: 점으로 그리는 아홉 장면
- `src/components/Home.jsx`, `Home.css`: 첫 화면
- `src/components/Site.jsx`: 메뉴와 연락처
- `src/posts.js`, `src/writing/`: 글 목록과 본문
- `src/components/CaseStudy.jsx`: 사례 두 쪽
- `src/pages.js`, `src/prerender.jsx`, `tools/prerender.mjs`: 주소마다의 제목과 설명, 본문이 든 HTML
- `tools/subset-font.py`: 글꼴(Pretendard)을 쓰인 글자만 남겨 다시 만듭니다. 글을 바꿔 새 글자가 생기면 `npm test` 가 알려 주고, 그때 돌립니다
- `tools/og.cjs`: 공유할 때 나오는 그림을 다시 만듭니다

## 색과 글꼴

- 흰 바탕, 먹색 `#17181a`, 회색 `#5b5d61`, 옅은 점 `#cfcfca`. 노랑 `#ffb800` 은 에이전트, AI로 이은 곳, 찾아낸 원인에만 씁니다
- 글꼴은 Pretendard 하나입니다

## 배포

main에 합치면 Vercel이 https://yclee.today 에 올립니다. 되돌릴 때는 Vercel에서 이전 배포로 되돌리거나, 합친 커밋을 되돌려 main에 올립니다.

## 사례의 숫자와 화면

FSK 이름과 화면의 공개는 허락을 받았습니다. 관제와 운항 화면은 예시 데이터로 띄운 것이고, 고객 수량, 담당자, 계약 정보는 넣지 않습니다.

## API

`api/daily-report.js` 와 `api/objection-simulator.js`, `api/intelligence.js` 는 첫 화면에서 쓰지 않지만 그대로 두었습니다.

GET `/api/intelligence?mission=world|panama|newark` retrieves NOAA/NWS, NASA EONET and USGS observations. POST takes `{ "mission": "world", "lang": "kr" }` and streams NDJSON events for source connection, parallel API calls, synthesis and the cited result; a cached result returns JSON. It accepts fixed missions only. The model never receives arbitrary URLs or customer data.

Production reuses server-only `ANTHROPIC_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`; optional `SIGNAL_DESK_MODEL` overrides the latency-oriented Haiku 4.5 default. AI execution fails closed without shared storage. Limits: 4 uncached requests/IP/10 minutes, 60 total/hour, one model call/run, 10-minute result cache, 90-second function ceiling. Provider failures are separate from zero results. Brief citations must reference successfully retrieved source IDs and actual record IDs.
