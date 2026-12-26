// Single source of truth for brand info. TODO: 서비스 이름이 정해지면 SITE_NAME만 바꾸세요.
export const SITE_NAME = "특허 이용권 스토어";
export const SITE_DESCRIPTION =
  "전문 지식 없이도 특허청 양식에 맞는 특허 서류를 완성하는 AI 도구의 이용권을 구매하세요.";

// 이용권을 사용하는 기존 문서 생성 도구 주소
export const TOOL_URL = "https://psc.kiam.kr";

export const NAV_ITEMS = [
  { href: "/products", label: "이용권" },
  { href: "/#how", label: "이용 방법" },
  { href: "/#faq", label: "자주 묻는 질문" },
] as const;

/**
 * 아직 영업을 시작하지 않았으면 true.
 *
 * true 인 동안에는 사이트 맨 위에 "준비 중" 띠가 뜨고, 결제 버튼이
 * 눌리지 않습니다. 사업자등록과 토스 결제 연동이 끝나면 false 로
 * 바꾸세요. 그 한 줄이면 영업이 시작됩니다.
 */
export const PREPARING = true;
