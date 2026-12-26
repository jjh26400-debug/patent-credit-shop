import { PREPARING } from "@/lib/site";

/**
 * 아직 영업을 시작하지 않았다는 안내 띠.
 *
 * 사업자등록과 결제 연동이 끝나면 lib/site.ts 의 PREPARING 을 false 로
 * 바꾸세요. 그러면 이 띠가 사라집니다. 다른 곳은 손댈 필요 없습니다.
 */
export function PreparingBanner() {
  if (!PREPARING) return null;

  return (
    <div className="bg-ink px-4 py-2.5 text-center text-sm text-white">
      <p className="kr-block">
        준비 중인 사이트입니다. 아직 구매하실 수 없습니다.
      </p>
    </div>
  );
}
