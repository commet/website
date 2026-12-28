// 글마다 제목은 본인 원문에서 가져왔다. 본문은 src/writing/<slug>.md 에 있다.
export const POSTS = [
  { slug: "fde-job-posts", title: "그거 원래 우리가 하던 일 아닌가요?", en: "Isn’t that what we already do?", note: "회사 338곳의 채용 공고 8,862건 분석", noteEn: "8,862 job posts from 338 companies", date: "2026" },
  { slug: "first-fde-project", title: "FDE로서 첫 프로젝트를 마쳤습니다", en: "Finishing my first project as an FDE", note: "물류기업에서 배운 열한 가지", noteEn: "Eleven lessons from a logistics company", date: "2026년 11월" },
  { slug: "interpreter", title: "이 통역 능력이 제 평생의 자산이 되었습니다", en: "What interpreting taught me", note: "통역병, 전략기획, 그리고 FDE", noteEn: "Army interpreter, strategy, then FDE", date: "2026" },
  { slug: "no-more-reports", title: "보고서를 쓰지 않기로 했습니다", en: "I decided to stop writing reports", note: "대표, DT, 현업이 함께 보는 AX 지도", noteEn: "One AX map for executives, IT, and operations", date: "2026" },
  { slug: "ai-requests", title: "회사 안에서 받는 AI 요청들", en: "AI requests inside a company", note: "보안과 도구의 제약을 설계 입력값으로", noteEn: "Security and tool limits as design input", date: "2026년 1월" },
  { slug: "ask-the-ai", title: "이 도구를 어떻게 쓸지를 이 도구한테 물어볼 수 있다", en: "You can ask the tool how to use the tool", note: "사내 AI 강연에서 나눈 이야기", noteEn: "From in-house AI talks", date: "2026" },
  { slug: "how-to-build", title: "‘어떻게 만드는가’\u2060의 시대가 끝나고 있습니다", en: "The era of “how to build” is ending", note: "Claude Code 해커톤 수상작을 보고", noteEn: "On the Claude Code hackathon winners", date: "2026년 2월" },
  { slug: "hackathon", title: "비개발자가 Claude Code 해커톤에 갔다 온 이야기", en: "A non-developer at a Claude Code hackathon", note: "전략기획자가 개발자 팀에서 한 일", noteEn: "A strategist on a team of developers", date: "2026년 1월" },
  { slug: "who-to-read", title: "이분들 글이 더 많이 읽혔으면 하는 마음에", en: "Eight people to read on AI", note: "AI를 공부할 때 읽는 여덟 분", noteEn: "People I keep reading on LinkedIn", date: "2026년 10월" },
];
// 첫 화면의 글 목록. 읽는 사람이 궁금한 것으로 묶는다.
export const SHELVES = [
  { kr: "FDE가 무슨 일인지 궁금할 때", en: "What an FDE does", slugs: ["fde-job-posts", "first-fde-project"] },
  { kr: "경영진과 현업 사이에서 일할 때", en: "Working between executives and operations", slugs: ["interpreter", "no-more-reports"] },
  { kr: "회사에서 AI를 배우고 쓰기 시작할 때", en: "Learning and using AI at work", slugs: ["ai-requests", "ask-the-ai", "who-to-read"] },
  { kr: "개발자가 아닌데 만들고 싶을 때", en: "Building without an engineering background", slugs: ["how-to-build", "hackathon"] },
];
