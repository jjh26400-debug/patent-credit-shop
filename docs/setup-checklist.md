# 남은 설정

사이트: https://patent-credit-shop.vercel.app
결과물이 어디에 있는지는 [where-everything-lives.md](where-everything-lives.md) 를 보세요.

## 끝난 것

- Supabase 비밀 키를 Vercel에 등록 (결제 서버 로직이 동작합니다)
- 도구 연동용 비밀키 2개 생성·등록 (`TOOL_API_SECRET`, `TOOL_TOKEN_SIGNING_SECRET`)
- **이메일+비밀번호 로그인** 추가 — 카카오 없이도 가입·결제가 됩니다
- **사장님 계정 가입 완료, 관리자 권한 부여** — `/admin` 에서 가격·주문·환불·
  사업자 정보·상담 내역을 보실 수 있습니다
- **AI 상담 챗봇** 추가 (카드 등록만 하면 켜집니다, 아래 3번)

---

## 1. 저장소를 비공개로 (아직 공개 상태)

https://github.com/jjh26400-debug/patent-credit-shop/settings

맨 아래 **Danger Zone** → **Change repository visibility** → **Make private**

> 이건 제가 대신 못 합니다. 저장소 설정 변경은 막혀 있습니다.

---

## 2. 토스페이먼츠 키 (결제를 받으려면 필수)

https://developers.tosspayments.com → 로그인 → **내 개발정보**

테스트 키 두 개를 Vercel 환경변수에 추가하세요.
(Vercel → patent-credit-shop → Settings → Environment Variables → 환경 변수 추가)

| 키 | 값 | 유형 |
|---|---|---|
| `NEXT_PUBLIC_TOSS_CLIENT_KEY` | 테스트 **클라이언트 키** | 구성 |
| `TOSS_SECRET_KEY` | 테스트 **시크릿 키** | 비밀 |

환경은 셋 다 체크하세요. 넣어두시면 제가 결제 전 과정을 테스트해 드립니다.

실제 판매 시작할 때 **라이브 키**로 바꾸시면 됩니다. 그 전까지는 테스트 카드로만 결제됩니다.

---

## 3. AI 상담 챗봇 켜기 (카드 등록)

챗봇은 이미 사이트에 붙어 있지만, AI 답변만 나오지 않습니다.
Vercel이 **무료 크레딧을 쓰는 데에도 카드 등록을 먼저 요구**하기 때문입니다.

https://vercel.com/1234-eb0f/~/ai-gateway?modal=add-credit-card

등록하면 무료 크레딧부터 차감됩니다. 비용 상한은 이미 걸어 두었습니다:

- 이 프로젝트 **월 $1** (약 1,500원). 넘으면 챗봇만 멈추고 사이트는 정상입니다.
- 손님 1명당 **분당 5회 / 하루 30회**, 사이트 전체 **하루 300회**

카드를 등록하신 뒤 알려 주시면, 주제 제한이 제대로 걸리는지 전부 테스트해 드립니다.

> 챗봇은 특허 가능성·침해 여부 같은 **판단은 전부 거절**하도록 되어 있습니다.
> 변리사법 위반 소지를 피하기 위한 것입니다. 기준을 바꾸려면 `lib/chat/gate.ts` 한 곳만 고치면 됩니다.

---

## 4. 카카오 로그인 (선택, 나중에)

지금은 이메일 로그인으로 쓸 수 있습니다. 카카오를 붙이려면:

**Kakao Developers** (https://developers.kakao.com) → 애플리케이션 추가하기

1. 앱 설정 → 플랫폼 → Web → 사이트 도메인: `https://patent-credit-shop.vercel.app`
2. 제품 설정 → 카카오 로그인 **ON**
3. Redirect URI에 정확히 추가:
   `https://ntcwsjxalhfqotwxabor.supabase.co/auth/v1/callback`
4. 동의항목에서 `닉네임`, `카카오계정(이메일)` 설정
5. 앱 키 → **REST API 키** 복사 / 보안 → **Client Secret** 생성 후 복사

**Supabase** → Authentication → Sign In / Providers → **Kakao** → Enable
→ Client ID에 REST API 키, Client Secret에 Client Secret

**Supabase** → Authentication → URL Configuration
→ Site URL: `https://patent-credit-shop.vercel.app`
→ Redirect URLs에 추가: `https://patent-credit-shop.vercel.app/**`

---

## 5. 공개 전 반드시 고칠 것

- [ ] **상세페이지 후기 3개는 지어낸 예시입니다.** 실제 후기로 바꾸거나 지우세요.
      (`lib/content.ts`의 `REVIEWS`) 지어낸 후기로 판매하면 표시광고법 위반입니다.
- [ ] 가격을 실제 가격으로 — `/admin`에서 수정
- [ ] 사업자 정보 입력 — `/admin`에서 입력하면 사이트 하단에 반영됩니다 (법정 필수)
- [ ] `lib/site.ts`의 `SITE_NAME`을 실제 서비스 이름으로
- [ ] `app/terms`, `app/privacy`, `app/refund`의 `TODO` 채우고 법률 검토
- [ ] `public/og.png` (1200×630) 추가
- [ ] **고객센터 연락처 입력** (`/admin`). 비어 있으면 챗봇이 답을 모를 때
      손님을 어디로 보낼지 안내하지 못합니다.

---

## 도구(특허메이커) 쪽 연동

`TOOL_API_SECRET` 값은 Vercel 환경변수 화면에서 확인할 수 있습니다.
도구 서버에 같은 값을 넣고, [tool-integration.md](tool-integration.md)대로 구현하면 됩니다.
