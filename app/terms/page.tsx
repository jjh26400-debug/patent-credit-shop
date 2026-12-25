import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "이용약관",
  description: `${SITE_NAME} 이용약관`,
};

// TODO: 아래는 뼈대입니다. 공개 전 반드시 법률 검토를 받고 회사 사정에 맞게 고치세요.
export default function TermsPage() {
  return (
    <LegalPage title="이용약관" updatedAt="TODO">
      <section>
        <h2>제1조 (목적)</h2>
        <p>
          이 약관은 {SITE_NAME}(이하 &ldquo;회사&rdquo;)가 제공하는 특허 서류 작성
          서비스 이용권의 판매와 이용에 관한 조건을 정합니다.
        </p>
      </section>

      <section>
        <h2>제2조 (용어)</h2>
        <ul>
          <li>이용권: 특허 서류 1건을 작성할 수 있는 권리입니다.</li>
          <li>회원: 카카오 계정으로 로그인해 서비스를 이용하는 사람입니다.</li>
          <li>도구: 실제로 서류를 작성하는 웹 서비스입니다.</li>
        </ul>
      </section>

      <section>
        <h2>제3조 (이용권의 구매와 지급)</h2>
        <p>
          결제가 승인되면 이용권이 회원 계정에 즉시 지급됩니다. 이용권은 다른 사람에게
          넘기거나 현금으로 바꿀 수 없습니다.
        </p>
      </section>

      <section>
        <h2>제4조 (이용권의 차감)</h2>
        <p>
          서류 1건을 작성할 때 이용권 1건이 차감됩니다. 같은 서류를 수정하는 데에는
          추가로 차감하지 않습니다.
        </p>
      </section>

      <section>
        <h2>제5조 (환불)</h2>
        <p>환불은 별도의 환불 정책을 따릅니다.</p>
      </section>

      <section>
        <h2>제6조 (회사의 책임)</h2>
        <p>
          서비스가 만드는 서류는 출원을 돕기 위한 초안입니다. 특허 등록 여부나 심사
          결과를 보장하지 않으며, 실제 출원 전 전문가 검토를 권장합니다.
        </p>
      </section>

      <section>
        <h2>제7조 (지식재산권)</h2>
        <p>
          회원이 입력한 내용과 그 결과물의 권리는 회원에게 있습니다. 회사는 서비스
          제공에 필요한 범위에서만 이를 처리합니다.
        </p>
      </section>

      <section>
        <h2>제8조 (약관의 변경)</h2>
        <p>
          약관이 바뀌면 시행일 7일 전(회원에게 불리한 변경은 30일 전)에 서비스 안에
          공지합니다.
        </p>
      </section>
    </LegalPage>
  );
}
