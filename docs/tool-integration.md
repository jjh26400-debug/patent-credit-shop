# 도구(특허메이커) 연동 명세

판매 사이트가 이용권을 팔고, 도구(psc.kiam.kr)가 그 이용권을 차감합니다.
도구 쪽에서 아래 두 가지를 구현하면 연동이 끝납니다.

판매 사이트 주소를 아래에서 `SHOP`이라고 부릅니다. (예: `https://patent-credit-shop.vercel.app`)

---

## 1. 사용자가 도구로 들어올 때

판매 사이트의 **도구 사용하기** 버튼은 로그인한 사용자를 이렇게 보냅니다.

```
https://psc.kiam.kr/?token=<토큰>
```

- 토큰은 **5분** 동안만 유효합니다.
- 도구는 이 토큰을 그 사용자의 세션에 저장해 두었다가, 아래 API를 부를 때 그대로 보냅니다.
- 토큰이 없거나 만료됐다면 사용자를 `SHOP/go/tool`로 보내면 새 토큰을 받아 돌아옵니다.

> 토큰 안에는 판매 사이트의 사용자 ID만 들어 있습니다. 도구가 직접 열어볼 필요는 없습니다.

---

## 2. 서류 1건을 만들 때 (이용권 차감)

서류 생성을 **시작하기 전에** 도구 서버에서 호출합니다. 브라우저에서 직접 부르면 안 됩니다
(공유 비밀키가 노출됩니다).

```http
POST SHOP/api/credits/consume
Content-Type: application/json
X-Tool-Secret: <TOOL_API_SECRET>

{
  "token": "<사용자 토큰>",
  "documentId": "1764"
}
```

`documentId`는 도구가 쓰는 **문서 고유 번호**입니다. 같은 문서로 여러 번 호출해도
이용권은 **한 번만** 차감됩니다. 재시도나 새로고침에 안전합니다.

응답:

| 상태 | 본문 | 뜻 |
|---|---|---|
| 200 | `{"ok":true,"balance":4}` | 차감 완료, 남은 이용권 4건 |
| 402 | `{"error":"insufficient_credits"}` | 이용권이 없음 → 구매 페이지로 안내 |
| 401 | `{"error":"unauthorized"}` | 비밀키가 틀림 |
| 401 | `{"error":"invalid_token"}` | 토큰이 틀렸거나 만료됨 → `SHOP/go/tool`로 보내기 |

402를 받으면 `SHOP/products`로 안내해 주세요.

---

## 3. 남은 이용권 확인 (선택)

```http
GET SHOP/api/credits/balance?token=<사용자 토큰>
X-Tool-Secret: <TOOL_API_SECRET>
```

응답: `{"ok":true,"balance":3}`

---

## 4. 공유할 값

판매 사이트의 환경변수 두 개를 도구 쪽과 맞춰야 합니다.

| 이름 | 쓰는 곳 | 설명 |
|---|---|---|
| `TOOL_API_SECRET` | 판매 사이트 ↔ 도구 서버 | `X-Tool-Secret` 헤더에 넣는 공유 비밀키 |
| `TOOL_TOKEN_SIGNING_SECRET` | 판매 사이트만 | 토큰 서명용. 도구에 알려줄 필요 없음 |

두 값 모두 **추측할 수 없는 긴 임의 문자열**로 만드세요. 예:

```bash
openssl rand -base64 32
```

Vercel 환경변수에 넣고, 도구 쪽에는 `TOOL_API_SECRET`만 안전한 경로로 전달하세요.
채팅이나 이메일 본문에 그대로 적지 마세요.

---

## 5. 권장 순서

1. 도구에서 서류 생성 버튼을 누름
2. 도구 서버가 `consume`을 호출
3. 200이면 생성 진행, 402면 구매 안내
4. 생성에 실패해도 같은 `documentId`로 재시도하면 추가 차감되지 않음
