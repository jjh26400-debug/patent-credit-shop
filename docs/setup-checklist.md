# 공개 전 설정 체크리스트

사이트는 이미 배포돼 있습니다: https://patent-credit-shop.vercel.app

아래는 **직접 하셔야 하는 일**입니다. 순서대로 하시면 됩니다.

---

## 1. 저장소를 비공개로 (아직 공개 상태입니다)

GitHub → 저장소 → **Settings** → 맨 아래 **Danger Zone** →
**Change repository visibility** → **Private**

---

## 2. Vercel 환경변수 채우기 (필수)

Vercel → `patent-credit-shop` 프로젝트 → **Settings** → **Environment Variables**

이미 들어 있는 값: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
`NEXT_PUBLIC_SITE_URL`

### 2-1. Supabase 서버 키 (이게 없으면 결제가 동작하지 않습니다)

Supabase → `patent-credit-shop` 프로젝트 → **Project Settings** → **API Keys** →
`service_role` 키를 복사해서 아래 이름으로 추가하고, **Sensitive**로 표시하세요.

```
SUPABASE_SERVICE_ROLE_KEY
```

> 이 키는 모든 보안 규칙을 통과합니다. 브라우저 쪽 코드나 공개 저장소에 절대 넣지 마세요.

### 2-2. 토스페이먼츠 키

https://developers.tosspayments.com → 로그인 → **내 개발정보**

- 테스트용 **클라이언트 키** → `NEXT_PUBLIC_TOSS_CLIENT_KEY`
- 테스트용 **시크릿 키** → `TOSS_SECRET_KEY` (Sensitive)

테스트가 끝나고 실제로 판매할 때 라이브 키로 바꾸시면 됩니다.

### 2-3. 도구 연동용 비밀키 두 개

터미널에서 두 번 실행해 서로 다른 값을 만드세요.

```bash
openssl rand -base64 32
```

- 첫 번째 값 → `TOOL_API_SECRET`
- 두 번째 값 → `TOOL_TOKEN_SIGNING_SECRET` (Sensitive)

`TOOL_API_SECRET`은 도구(특허메이커) 서버에도 같은 값을 넣어야 합니다.
자세한 내용은 [tool-integration.md](tool-integration.md)를 보세요.

> 환경변수를 추가한 뒤에는 **Deployments → 최신 배포 → Redeploy**를 눌러야 반영됩니다.

---

## 3. 카카오 로그인 연결

### 3-1. Kakao Developers에서 앱 만들기

https://developers.kakao.com → **내 애플리케이션** → **애플리케이션 추가하기**

1. **앱 설정 → 플랫폼 → Web**에 사이트 도메인 추가:
   `https://patent-credit-shop.vercel.app`
2. **제품 설정 → 카카오 로그인**을 **ON**
3. **Redirect URI**에 아래를 정확히 추가:
   ```
   https://ntcwsjxalhfqotwxabor.supabase.co/auth/v1/callback
   ```
4. **동의항목**에서 `닉네임`, `카카오계정(이메일)`을 필수 또는 선택으로 설정
5. **앱 키 → REST API 키**를 복사
6. **보안 → Client Secret**을 생성하고 **사용함**으로 설정한 뒤 복사

### 3-2. Supabase에 키 넣기

Supabase → **Authentication** → **Sign In / Providers** → **Kakao** → Enable

- Client ID: 위의 **REST API 키**
- Client Secret: 위의 **Client Secret**

### 3-3. 돌아올 주소 등록

Supabase → **Authentication** → **URL Configuration**

- **Site URL**: `https://patent-credit-shop.vercel.app`
- **Redirect URLs**에 추가: `https://patent-credit-shop.vercel.app/**`

---

## 4. 관리자 계정 지정

카카오 로그인으로 **한 번 로그인한 뒤에**, Supabase → **SQL Editor**에서 실행하세요.

```sql
update public.profiles
set is_admin = true
where id = (select id from auth.users where email = '본인_이메일');
```

이제 `/admin`에서 가격 수정, 주문 조회, 환불, 사업자 정보 입력을 할 수 있습니다.

---

## 5. 내용 채우기

- `/admin`에서 **사업자 정보**를 입력하세요. 사이트 하단에 바로 반영됩니다. (법정 필수)
- `/admin`에서 **가격**을 실제 가격으로 바꾸세요. (지금은 예시 가격입니다)
- `lib/site.ts`의 `SITE_NAME`을 실제 서비스 이름으로 바꾸세요.
- **`lib/content.ts`의 후기는 제가 지어낸 예시입니다. 반드시 실제 후기로 바꾸거나
  지우세요.** 지어낸 후기를 그대로 두고 판매하면 표시광고법 위반이 될 수 있습니다.
- `app/terms`, `app/privacy`, `app/refund`의 `TODO`를 채우고 법률 검토를 받으세요.

---

## 6. 결제 테스트

1. 위 2번과 3번을 끝낸 뒤 카카오로 로그인
2. 이용권 하나를 **테스트 키로** 결제
3. 헤더의 **이용권 N건**이 늘어나는지 확인
4. `/admin`의 주문 목록에 **결제 완료**로 뜨는지 확인
5. **환불** 버튼을 눌러 이용권이 회수되는지 확인

여기까지 되면 라이브 키로 바꾸고 실제 판매를 시작하시면 됩니다.
