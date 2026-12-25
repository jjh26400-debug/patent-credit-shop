import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: `${SITE_NAME} 개인정보처리방침`,
};

// TODO: 아래는 뼈대입니다. 실제 수집 항목·보관 기간·수탁사를 확인해 고치고,
// 공개 전 법률 검토를 받으세요. 개인정보처리방침은 법정 공개 의무 사항입니다.
export default function PrivacyPage() {
  return (
    <LegalPage title="개인정보처리방침" updatedAt="TODO">
      <section>
        <h2>1. 수집하는 항목</h2>
        <ul>
          <li>이메일 가입 시: 이메일 주소</li>
          <li>카카오 로그인 시: 이름(닉네임), 이메일, 카카오 회원번호</li>
          <li>결제 시: 주문 정보, 결제 수단 정보(카드번호는 회사가 보관하지 않음)</li>
          <li>자동 수집: 접속 기록, 쿠키</li>
          <li>
            AI 상담 이용 시: 입력하신 질문과 답변 내용. 접속 IP는 원본을 저장하지 않고,
            과도한 이용을 막기 위한 암호화 값(해시)으로만 보관합니다.
          </li>
        </ul>
      </section>

      <section>
        <h2>2. 이용 목적</h2>
        <ul>
          <li>회원 확인과 로그인</li>
          <li>이용권 판매, 지급, 차감, 환불</li>
          <li>고객 문의 응대와 서비스 개선</li>
          <li>AI 상담 제공과 상담 품질 개선, 자동화된 이용 제한</li>
        </ul>
      </section>

      <section>
        <h2>3. 보관 기간</h2>
        <p>
          회원 탈퇴 시 지체 없이 파기합니다. 다만 전자상거래법 등 법령이 정한 거래
          기록(계약·청약철회 5년, 대금 결제 5년, 소비자 불만 처리 3년)은 해당 기간
          동안 보관합니다.
        </p>
        <p>
          AI 상담 내용은 수집일로부터 <strong>90일</strong>이 지나면 자동으로 삭제합니다.
        </p>
      </section>

      <section>
        <h2>4. 처리 위탁</h2>
        <ul>
          <li>결제: 토스페이먼츠 (결제 처리와 결제 분쟁 대응)</li>
          <li>인프라: Supabase, Vercel (데이터 보관과 서비스 운영)</li>
          <li>로그인: 카카오 (간편 로그인)</li>
          <li>AI 상담: Vercel AI Gateway 및 이를 통해 연결되는 AI 모델 제공사 (상담 답변 생성)</li>
        </ul>
        <p>TODO: 국외 이전이 있는 경우 이전 국가·시점·방법을 함께 적어야 합니다.</p>
      </section>

      <section>
        <h2>5. 이용자의 권리</h2>
        <p>
          언제든지 본인의 개인정보 열람, 정정, 삭제, 처리 정지를 요청할 수 있습니다.
          고객센터로 연락 주시면 지체 없이 처리합니다.
        </p>
      </section>

      <section>
        <h2>6. 개인정보 보호책임자</h2>
        <p>TODO: 성명, 직위, 연락처를 적어 주세요. (사이트 하단 정보와 같아야 합니다.)</p>
      </section>
    </LegalPage>
  );
}
