import Link from "next/link";

// 임시 홈. 4단계(페이지 UI)에서 히어로·이용 방법·사례·FAQ로 채운다.
export default function Home() {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-20 pb-10 text-center">
      <span className="inline-flex rounded-full bg-violet-soft px-3 py-1 text-sm font-semibold text-violet">
        AI 특허 서류 작성
      </span>
      <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-ink md:text-5xl">
        <span className="kr-block">어려운 특허 서류,</span>{" "}
        <span className="kr-block">이제 쉽고 정확하게</span>
      </h1>
      <p className="mx-auto mt-5 max-w-xl text-lg text-ink-soft">
        아이디어만 있으면 특허청 양식에 맞는 출원 서류를 단계별로 완성합니다.
      </p>
      <Link
        href="/products"
        className="mt-8 inline-flex rounded-full bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-strong"
      >
        이용권 보러 가기
      </Link>
    </section>
  );
}
