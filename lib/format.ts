export function won(amount: number) {
  return `${amount.toLocaleString("ko-KR")}원`;
}

/** 건당 단가 (내림) */
export function perCredit(price: number, credits: number) {
  return Math.floor(price / credits);
}

export function discountRate(price: number, listPrice: number | null) {
  if (!listPrice || listPrice <= price) return 0;
  return Math.round(((listPrice - price) / listPrice) * 100);
}
