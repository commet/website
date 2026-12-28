import { POSTS } from "./posts.js";

const CASES = {
  fsk: "물류기업 FSK L&S의 운송 관제와 서류 처리. 출고 지연이 도착에 미치는 영향, 도착 예측 보정, 서류 판독에서 주문 승인까지의 설계와 구현.",
  strix: "SK On 전략기획팀의 AI 지식 시스템 STRIX. 개발부터 보안 협의, 경영진 설명, 사용자 교육과 사내 확산까지.",
};

export const PATHS = ["/", ...POSTS.map((p) => `/writing/${p.slug}`), ...Object.keys(CASES).map((id) => `/case-study/${id}`)];

// 주소 하나가 어떤 쪽인지, 그 쪽의 제목과 설명이 무엇인지 한 곳에서 정한다.
export function pageOf(pathname) {
  const path = pathname.replace(/\/$/, "") || "/";
  const caseId = Object.keys(CASES).find((id) => path === `/case-study/${id}`);
  const post = POSTS.find((p) => path === `/writing/${p.slug}`);
  const title = (kr) => {
    const site = kr ? "이예찬 | FDE와 AX, 현장에서 배운 것" : "Yaechan Lee | FDE and AX, learned on site";
    const own = caseId ? caseId.toUpperCase() : post && (kr ? post.title : post.en);
    return own ? `${own} | ${site}` : site;
  };
  return { path, caseId, post, title, description: CASES[caseId] || post?.note };
}
