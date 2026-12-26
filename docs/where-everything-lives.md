# 결과물이 어디에 있나

이 사이트는 **세 곳**에 나뉘어 있습니다. 사장님 컴퓨터에는 아무것도 없습니다.

| 무엇 | 어디 | 주소 |
|---|---|---|
| **돌아가는 사이트** | Vercel | https://patent-credit-shop.vercel.app |
| **소스 코드** | GitHub | https://github.com/jjh26400-debug/patent-credit-shop |
| **데이터베이스** | Supabase (서울) | https://supabase.com/dashboard/project/ntcwsjxalhfqotwxabor |

---

## 세 곳이 어떻게 연결되나

```
사장님 ─▶ GitHub (코드)
              │  푸시하면 자동으로
              ▼
          Vercel (사이트를 띄움) ──▶ Supabase (데이터를 읽고 씀)
              │
              ▼
           손님이 봄
```

**GitHub에 코드를 올리면 Vercel이 알아서 새로 배포합니다.** 따로 올릴 필요가 없습니다.
배포는 보통 1~2분 걸립니다.

### Vercel — 사이트를 띄우는 곳
손님이 주소를 치면 여기서 화면이 나옵니다. 비밀키(Supabase 키, 결제 키 등)도
여기 "환경 변수"에 보관됩니다. 코드에는 들어 있지 않습니다.

### GitHub — 코드가 쌓이는 곳
지금까지 만든 것이 커밋 단위로 전부 남아 있습니다. 잘못되면 되돌릴 수 있습니다.
브랜치 이름은 `claude/loving-ptolemy-pl6ukj` 입니다.

### Supabase — 데이터가 사는 곳
회원, 상품, 주문, 이용권, 사업자 정보, 상담 내역이 들어 있습니다.
상품 가격을 바꾸면 사이트에 **바로** 반영됩니다 (배포 안 해도 됨).

---

## 내 컴퓨터로 받고 싶을 때

```bash
git clone https://github.com/jjh26400-debug/patent-credit-shop.git
```

받은 다음 실행하려면 Node.js가 필요하고, 비밀키를 담은 `.env.local` 파일을
직접 만들어야 합니다. `README.md`에 어떤 값이 필요한지 적혀 있습니다.

> 받지 않아도 사이트는 잘 돌아갑니다. 코드를 직접 고치실 게 아니라면 받을 필요 없습니다.

---

## 돈이 나가는 지점

| 어디 | 지금 | 한도 |
|---|---|---|
| Vercel 호스팅 | 무료 | 취미 플랜 |
| Supabase | 무료 | 월 50,000명까지 |
| **AI 상담 챗봇** | **아직 안 켜짐** | 월 $1 (약 1,500원) 상한을 걸어 둠 |
| 토스페이먼츠 | 아직 안 켜짐 | 결제 건당 수수료 |

챗봇은 월 $1을 넘으면 **챗봇만 멈추고** 사이트와 결제는 그대로 돌아갑니다.

---

## 로그인 주소

- Vercel — https://vercel.com (GitHub 계정으로)
- GitHub — https://github.com
- Supabase — https://supabase.com/dashboard
- 우리 사이트 관리자 — https://patent-credit-shop.vercel.app/admin

관리자 페이지는 **가입하신 계정으로 로그인해야** 보입니다.
여기서 가격 수정, 주문 조회, 환불, 사업자 정보 입력, 상담 내역 열람을 하실 수 있습니다.
