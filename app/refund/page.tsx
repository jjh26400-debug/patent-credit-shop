import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "환불 정책",
  description: `${SITE_NAME}의 이용권 환불 기준입니다.`,
};

// TODO: 실제 운영 정책에 맞게 검토·수정하세요. 전자상거래법상 청약철회 기준을 지켜야 합니다.
export default function RefundPage() {
  return (
    <LegalPage title="환불 정책" updatedAt="TODO">
      <section>
        <h2>1. 미사용 이용권</h2>
        <p>
          구매한 이용권을 한 건도 사용하지 않았다면, 결제일로부터 7일 이내에 전액
          환불받을 수 있습니다.
        </p>
      </section>

      <section>
        <h2>2. 일부 사용한 이용권</h2>
        <p>
          일부를 사용한 경우, 사용하지 않고 남은 이용권에 대해 환불을 요청할 수
          있습니다. 이때 환불 금액은 할인 전 1건 가격을 기준으로 사용분을 뺀 금액으로
          계산합니다.
        </p>
      </section>

      <section>
        <h2>3. 환불이 어려운 경우</h2>
        <ul>
          <li>이미 서류 작성을 완료해 결과물을 내려받은 이용권</li>
          <li>결제일로부터 7일이 지난 미사용 이용권 (TODO: 기간 정책 확정)</li>
          <li>부정한 방법으로 이용권을 얻은 경우</li>
        </ul>
      </section>

      <section>
        <h2>4. 신청 방법</h2>
        <p>
          고객센터 이메일로 주문번호와 환불 사유를 보내 주세요. 영업일 기준 3일 안에
          처리하며, 카드 결제는 카드사 사정에 따라 취소 반영에 며칠이 더 걸릴 수
          있습니다.
        </p>
      </section>

      <section>
        <h2>5. 서비스 장애로 사용하지 못한 경우</h2>
        <p>
          회사의 사정으로 서비스를 이용하지 못한 경우, 해당 이용권은 차감하지 않거나
          전액 환불합니다.
        </p>
      </section>
    </LegalPage>
  );
}
