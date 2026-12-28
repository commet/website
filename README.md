# yclee.today

이예찬의 개인 사이트입니다. FDE와 AX를 알고 싶은 분들이 읽을 글과 사례를 모았습니다.

첫 화면은 통역병 때 들은 말, 「사실 한국군은 우리의 의도를 A로 이해하고 있는데, 우리 미군의 진짜 의도는 B야」에서 시작합니다. 글자는 창에 고정되어 있고 색 바탕만 올라옵니다. 바탕이 지나간 자리에서 A가 B로 바뀝니다. 그림은 쓰지 않습니다.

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
- `src/components/Home.jsx`, `Home.css`: 첫 화면
- `src/components/Site.jsx`: 메뉴와 연락처
- `src/posts.js`, `src/writing/`: 글 목록과 본문
- `src/components/CaseStudy.jsx`: 사례 두 쪽
- `src/pages.js`, `src/prerender.jsx`, `tools/prerender.mjs`: 주소마다의 제목과 설명, 본문이 든 HTML
- `tools/subset-font.py`: 글꼴 두 개(고운바탕, Pretendard)를 쓰인 글자만 남겨 다시 만듭니다. 글을 바꿔 새 글자가 생기면 `npm test` 가 알려 주고, 그때 돌립니다
- `tools/og.cjs`: 공유할 때 나오는 그림을 다시 만듭니다

## 색과 글꼴

- 분홍 `#f4b9c5`, 와인 `#6f1023`, 긴 글을 읽는 바탕 `#fbe7ea`. 두 색이 바탕과 글자를 번갈아 맡습니다
- 제목은 고운바탕 굵은체, 본문은 프리텐다드

## 배포

main에 합치면 Vercel이 https://yclee.today 에 올립니다. 되돌릴 때는 Vercel에서 이전 배포로 되돌리거나, 합친 커밋을 되돌려 main에 올립니다.

## 사례의 숫자와 화면

FSK 이름과 화면의 공개는 허락을 받았습니다. 관제와 운항 화면은 예시 데이터로 띄운 것이고, 고객 수량, 담당자, 계약 정보는 넣지 않습니다.

## API

`api/daily-report.js` 와 `api/objection-simulator.js`, `api/intelligence.js` 는 첫 화면에서 쓰지 않지만 그대로 두었습니다.

GET `/api/intelligence?mission=world|panama|newark` retrieves NOAA/NWS, NASA EONET and USGS observations. POST takes `{ "mission": "world", "lang": "kr" }` and streams NDJSON events for source connection, parallel API calls, synthesis and the cited result; a cached result returns JSON. It accepts fixed missions only. The model never receives arbitrary URLs or customer data.

Production reuses server-only `ANTHROPIC_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`; optional `SIGNAL_DESK_MODEL` overrides the latency-oriented Haiku 4.5 default. AI execution fails closed without shared storage. Limits: 4 uncached requests/IP/10 minutes, 60 total/hour, one model call/run, 10-minute result cache, 90-second function ceiling. Provider failures are separate from zero results. Brief citations must reference successfully retrieved source IDs and actual record IDs.
