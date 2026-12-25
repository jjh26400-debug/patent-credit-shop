# 특허 이용권 판매 사이트

특허 서류 자동 작성 도구(psc.kiam.kr)의 **건별 이용권**을 파는 사이트입니다.
결제가 끝나면 이용권이 계정에 쌓이고, 도구에서 서류를 1건 만들 때마다 1건씩 차감됩니다.

- Next.js (App Router) · TypeScript · Tailwind CSS
- Supabase (Postgres + RLS + 카카오 로그인)
- 토스페이먼츠 결제
- Vercel 배포

## 페이지

| 경로 | 설명 |
|---|---|
| `/` | 홈 |
| `/products`, `/products/[slug]` | 이용권 목록·상세 |
| `/checkout`, `/checkout/success`, `/checkout/fail` | 결제 |
| `/login`, `/auth/callback` | 카카오 로그인 |
| `/admin` | 관리자 (상품·가격, 주문, 환불, 사업자 정보) |
| `/terms`, `/privacy`, `/refund` | 약관·방침 (법정 필수) |
| `/go/tool` | 도구로 이동 (서명 토큰 발급) |

## 돈·이용권이 움직이는 방식

클라이언트는 **읽기만** 합니다. 금액과 이용권을 바꾸는 일은 모두 DB 함수로만 하며,
그 함수는 서버 전용 키(service_role)로만 부를 수 있습니다.

- 주문 금액은 서버가 DB의 상품 가격으로 만듭니다. 브라우저가 보낸 금액은 쓰지 않습니다.
- 결제 승인 결과의 금액이 저장된 주문 금액과 다르면 승인하지 않습니다.
- `complete_order`는 주문당 한 번만 이용권을 지급합니다 (새로고침·재시도에 안전).
- `consume_credit`은 문서 1건당 한 번만 차감합니다.
- 환불은 토스 취소가 성공한 뒤에만 남은 이용권 범위에서 회수합니다.

## 환경변수

`.env.example`를 복사해 `.env.local`로 만들고 채웁니다. Vercel에서는 같은 값을
프로젝트 환경변수에 넣습니다.

| 이름 | 비밀 | 설명 |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | 아니오 | Supabase 프로젝트 주소 |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 아니오 | Supabase 공개 키 |
| `SUPABASE_SERVICE_ROLE_KEY` | **예** | 서버 전용. 절대 클라이언트에 노출 금지 |
| `NEXT_PUBLIC_TOSS_CLIENT_KEY` | 아니오 | 토스 클라이언트 키 |
| `TOSS_SECRET_KEY` | **예** | 토스 시크릿 키 |
| `TOOL_API_SECRET` | **예** | 도구 서버와 나누는 공유 비밀키 |
| `TOOL_TOKEN_SIGNING_SECRET` | **예** | 도구 이동 토큰 서명키 |
| `NEXT_PUBLIC_SITE_URL` | 아니오 | 사이트 주소 (sitemap·OG용, 선택) |

## 개발

```bash
npm install
npm run dev
```

## 데이터베이스

`supabase/migrations/`의 SQL을 순서대로 적용합니다.

## 도구 연동

도구 쪽에서 해야 할 일은 [docs/tool-integration.md](docs/tool-integration.md)에 있습니다.

## 공개 전 할 일

- [ ] `lib/site.ts`의 `SITE_NAME`을 실제 서비스 이름으로
- [ ] `lib/content.ts`의 **예시 후기를 실제 후기로 교체하거나 삭제** (지금은 예시입니다)
- [ ] 가격을 실제 가격으로 (`/admin`에서 수정)
- [ ] `/admin`에서 사업자 정보 입력
- [ ] `app/terms`, `app/privacy`, `app/refund`의 `TODO` 채우고 법률 검토
- [ ] 토스 라이브 키로 교체
- [ ] `public/og.png` (1200×630) 추가
