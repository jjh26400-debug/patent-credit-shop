import "server-only";
import { listProducts } from "@/lib/products";
import { getSiteSettings } from "@/lib/settings";
import { PRODUCT_FAQ, STEPS } from "@/lib/content";
import { discountRate, perCredit, won } from "@/lib/format";
import { SITE_NAME, TOOL_URL } from "@/lib/site";

/**
 * 챗봇이 답할 때 쓰는 유일한 근거. 가격은 DB에서 실시간으로 읽는다.
 * 여기 없는 내용은 챗봇이 답하지 않는다 (지어내면 그대로 분쟁이 되므로).
 */
export async function buildKnowledge(): Promise<string> {
  const [products, settings] = await Promise.all([
    listProducts().catch(() => []),
    getSiteSettings().catch(() => null),
  ]);

  const priceLines = products.map((p) => {
    const rate = discountRate(p.price, p.list_price);
    const parts = [
      `- ${p.name} (slug: ${p.slug}): ${won(p.price)}, 특허 서류 ${p.credits}건`,
      `건당 ${won(perCredit(p.price, p.credits))}`,
    ];
    if (rate > 0 && p.list_price) parts.push(`정가 ${won(p.list_price)}에서 ${rate}% 할인`);
    if (p.summary) parts.push(p.summary);
    return parts.join(" · ");
  });

  const faqLines = PRODUCT_FAQ.map((f) => `- Q: ${f.q}\n  A: ${f.a}`);
  const stepLines = STEPS.map((s, i) => `${i + 1}. ${s.title} — ${s.body}`);

  const contact = [settings?.phone, settings?.email].filter(Boolean).join(" · ");
  const bizLines = [
    settings?.company_name && `- 상호: ${settings.company_name}`,
    settings?.ceo_name && `- 대표자: ${settings.ceo_name}`,
    settings?.business_no && `- 사업자등록번호: ${settings.business_no}`,
    contact && `- 고객센터: ${contact}`,
  ].filter(Boolean);

  return [
    `# ${SITE_NAME}`,
    `AI가 특허 출원 서류 초안을 작성해 주는 도구(특허메이커, ${TOOL_URL})의 이용권을 파는 사이트입니다.`,
    `이용권 1건 = 특허 서류 1건을 끝까지 작성.`,
    "",
    "## 판매 중인 이용권",
    priceLines.length ? priceLines.join("\n") : "- (등록된 상품이 없습니다)",
    "",
    "## 도구 사용 방법",
    stepLines.join("\n"),
    `- 결제가 끝나면 이용권이 계정에 바로 들어갑니다.`,
    `- 사이트 상단의 "도구 사용하기" 버튼을 누르면 도구로 이동합니다.`,
    `- 서류 1건을 만들 때 이용권이 1건 차감됩니다. 작성 중 수정은 추가 차감이 없습니다.`,
    "",
    "## 구매·결제",
    "- 회원가입: 이메일과 비밀번호로 가입합니다. (카카오 로그인은 준비 중입니다)",
    "- 결제 수단: 신용·체크카드 (토스페이먼츠)",
    "- 구매하려면 로그인이 필요합니다.",
    "",
    "## 환불",
    "- 사용하지 않은 이용권은 구매일로부터 7일 이내에 환불받을 수 있습니다.",
    "- 이미 사용한 이용권은 환불되지 않습니다.",
    "- 환불은 결제한 수단으로 돌려드리며, 남은 이용권은 회수됩니다.",
    "- 자세한 내용은 사이트의 환불 정책 페이지(/refund)를 안내하세요.",
    "",
    "## 자주 묻는 질문",
    faqLines.join("\n"),
    "",
    bizLines.length ? "## 사업자 정보\n" + bizLines.join("\n") : "",
    "",
    "## 이 도구의 한계 (정확히 안내할 것)",
    "- 출원 서류의 '초안'을 만들어 주는 도구입니다.",
    "- 특허 등록 여부를 보장하지 않습니다.",
    "- 실제 출원 전에는 변리사 등 전문가 검토를 권장합니다.",
  ]
    .filter((line) => line !== "")
    .join("\n");
}

/** 고객센터 연락처. 비어 있으면 안내를 생략한다. */
export async function contactLine(): Promise<string> {
  const settings = await getSiteSettings().catch(() => null);
  const contact = [settings?.phone, settings?.email].filter(Boolean).join(" · ");
  return contact ? `문의: ${contact}` : "";
}
