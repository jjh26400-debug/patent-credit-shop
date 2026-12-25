import "server-only";
import { gateway } from "@ai-sdk/gateway";

/**
 * Vercel AI Gateway 로 부르는 모델. 인증은 AI_GATEWAY_API_KEY 환경변수를
 * SDK 가 알아서 읽는다.
 *
 * Haiku 를 쓰는 이유: 상담 답변에 충분하면서 가장 싸다.
 * (입력 $0.10/M, 출력 $0.50/M — 대화 한 번에 1원이 안 된다)
 */
export const CHAT_MODEL = gateway("anthropic/claude-haiku-5.5");

export function gatewayConfigured(): boolean {
  return Boolean(process.env.AI_GATEWAY_API_KEY);
}
