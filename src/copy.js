// 한국어 문장은 본인이 쓴 글에서 가져왔다. 고칠 때는 원문의 말을 먼저 찾는다.
export const COPY = {
  kr: {
    hero: {
      who: "이예찬입니다. 카투사 통역병을 했고, 요즘은 고객사에 들어가 AI로 업무를 바꾸는 일(AX, FDE)을 합니다.",
      a: ["“사실 한국군은", "우리의 의도를 A로", "이해하고 있는데,"],
      b: ["우리 미군의", "진짜 의도는 B야”"],
      after: "통역병 때, 회의 전에 참석자들이 물 마시고 쉬는 시간이면 말을 걸었습니다. 점차 라포가 쌓이다 보니 이런 이야기까지 들을 수 있었습니다.",
      link: "통역병에서 FDE까지",
    },
    tongue: {
      said: "같은 회사 안에서, 같은 과제를 두고, 모두가 서로 다른 언어로 말합니다.",
      told: "그래서 같은 과제를 각 조직의 언어로 번역해, 같은 프레임 위에 보여줍니다.",
      rows: [
        { from: ["대표는", "의사결정", "을"], to: ["대표에게는", "지금 내려야 할 결정", "으로"] },
        { from: ["DT는", "시스템 이식", "을"], to: ["DT에게는", "열어야 할 필드와 인터페이스", "로"] },
        { from: ["현업은", "내 업무가 어떻게 바뀌나", "를 말합니다"], to: ["현업에게는", "재입력이 줄고 승인만 남는다", "로 번역됩니다"] },
      ],
      link: "보고서 대신 만든 지도",
    },
    pairs: [
      {
        id: "scope",
        from: { label: "물류기업에서 받은 첫 요청", word: ["선박", "자동 부킹"], body: "개발도 마쳤지만, 운영 이후까지 책임질 수 없다고 판단했습니다." },
        to: { label: "책임질 수 있는 범위", word: ["빈 자리", "자동 알림"], body: "배에 자리가 나면 알리기만 합니다. 자동화의 범위는 책임질 수 있는 만큼만 넓힙니다. 같은 원칙으로 에이전트마다 자율 실행, 승인 후 실행, 알림만 전송으로 권한 범위를 나눴습니다.", link: "첫 프로젝트에서 배운 열한 가지", href: "/writing/first-fde-project" },
      },
      {
        id: "cause",
        from: { label: "과제가 가장 많이 나온 단계", word: ["운송", "모니터링"], count: "8", body: "현업에서 나온 과제 32개 가운데 8개가 여기에 몰려 있었습니다." },
        to: { label: "문제의 출발점", word: ["B/L", "작성"], count: "3", body: "화물마다 쓰는 운송 서류입니다. 여기서 나온 과제는 3개뿐이었습니다. 불편은 원인보다 한참 뒤에서 터집니다. 그래서 원인 쪽으로 거슬러 올라갔습니다.", link: "물류기업 FSK L&S 사례", href: "/case-study/fsk" },
      },
    ],
    fde: {
      id: "fde",
      label: "FDE를 설명하면 가장 자주 듣는 말",
      word: ["“그거 원래", "우리가 하던 일", "아닌가요?”"],
      body: "틀린 말도 아닙니다. 그래서 정의 말고 기업 채용 공고를 봤습니다. 회사 338곳이 낸 공고 8,862건입니다.",
      found: "공고에 적힌 차이",
      heads: ["개발자", "FDE"],
      rows: [["코드 리뷰 요구", "20%", "7%"], ["프로토타입 요구", "34%", "65%"]],
      after: "연봉은 개발자와 거의 같습니다. 상위 업무라기보다 일 자체가 다릅니다. 그래서 누구에게나 나은 자리는 아닙니다.",
      link: "채용 공고 분석 읽기",
    },
    write: { title: "글" },
    work: {
      title: "사례",
      rows: [
        ["FSK L&S", "물류기업의 운송 관제와 문서 자동화", "/case-study/fsk"],
        ["STRIX", "SK On 전략기획팀이 쓰던 도구를 사내 AI 시스템으로", "/case-study/strix"],
      ],
    },
    meet: {
      title: "모임",
      rows: [
        ["FDE Lab", "FDE와 AX 실무자 커뮤니티입니다. 운영진으로 참여하고 있습니다. 케이스 토크에서 각자의 현장 경험과 판단을 나눕니다.", "https://fdelab.kr/"],
        ["FDE톤", "고객의 요구를 듣고, 풀어야 할 문제를 정하고, 팀으로 구현해 발표하는 해커톤입니다. 2026년 12월 5일 서강대학교에서 열었습니다."],
      ],
    },
    me: { title: ["비슷한 고민을 하고 계시면,", "편하게 말 걸어주세요."], call: "15분 대화 예약" },
  },
  en: {
    hero: {
      who: "I’m Yaechan Lee, once an interpreter with the U.S. Army in Korea. Now I work inside client companies, bringing AI into their work (FDE).",
      a: ["“The Korean side", "actually thinks", "we mean A,"],
      b: ["but we Americans", "really mean B.”"],
      after: "As an interpreter I talked with attendees during the water break before each meeting. Once they trusted me, I began to hear things like this.",
      link: "From interpreter to FDE",
    },
    tongue: {
      said: "Inside one company, facing the same task, everyone speaks a different language.",
      told: "So I translate that task into each group’s language, in one shared frame.",
      rows: [
        { from: ["Executives say", "the decision"], to: ["For executives", "a decision to make now"] },
        { from: ["IT says", "moving the system"], to: ["For IT", "fields and interfaces to open"] },
        { from: ["Operations asks", "how will my work change?"], to: ["For operations", "less retyping, only approvals"] },
      ],
      link: "The map I made instead of a report",
    },
    pairs: [
      {
        id: "scope",
        from: { label: "The first request from a logistics company", word: ["Auto-book", "vessel space"], body: "I finished building it, but judged that I could not take responsibility for it after launch." },
        to: { label: "What I could take responsibility for", word: ["Alert when", "space opens"], body: "I widen automation only as far as I can take responsibility for it. By the same rule, every agent either runs on its own, runs after approval, or only sends an alert.", link: "Eleven lessons from my first project", href: "/writing/first-fde-project" },
      },
      {
        id: "cause",
        from: { label: "The stage with the most tasks", word: ["Shipment", "monitoring"], count: "8", body: "Of the 32 tasks people raised, eight were here." },
        to: { label: "Where the trouble began", word: ["Writing", "the B/L"], count: "3", body: "The bill of lading is the transport document written for every shipment. Only three tasks came from it. Problems surface long after their cause, so I worked back toward it.", link: "The FSK L&S logistics case", href: "/case-study/fsk" },
      },
    ],
    fde: {
      id: "fde",
      label: "What I hear most when I explain what an FDE is",
      word: ["“Isn’t that", "what we", "already do?”"],
      body: "It is not wrong. So instead of definitions I read job postings: 8,862 of them, from 338 companies.",
      found: "What the postings say",
      heads: ["Developer", "FDE"],
      rows: [["Ask for code review", "20%", "7%"], ["Ask for prototypes", "34%", "65%"]],
      after: "Pay is about the same as a developer’s. It is a different job rather than a more senior one, so it does not suit everyone.",
      link: "Read the job-post study",
    },
    write: { title: "Writing" },
    work: {
      title: "Cases",
      rows: [
        ["FSK L&S", "Shipment monitoring and document automation for a logistics company", "/case-study/fsk"],
        ["STRIX", "A strategy team’s tool that grew into an internal AI system at SK On", "/case-study/strix"],
      ],
    },
    meet: {
      title: "Community",
      rows: [
        ["FDE Lab", "A community for FDE and AX practitioners. I am on the organizing team. At case talks, people share what they saw and decided on site.", "https://fdelab.kr/"],
        ["FDEthon", "A hackathon where teams listen to a client, define the problem, build a solution, and present it. Held at Sogang University on December 5, 2026."],
      ],
    },
    me: { title: ["If you are working on similar problems,", "come and talk to me."], call: "Book a 15-minute call" },
  },
};
