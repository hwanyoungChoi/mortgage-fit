// 크기 최악 계획(스펙 interior-item-limit-200 AC-3, "크기 재계산"). 서버 d1 테스트도 읽으므로 `@/` 별칭을 쓰지 않는다.
// 항목 `INTERIOR_ITEM_MAX_COUNT`개 × 견적·지급 상한, 모든 선택 키, id 64자, 글자 칸은 상한 길이, `lineOrder`는 줄 key
// (129자) 전부, 금액은 13자리다. 글자는 기본이 한글(UTF-8 3바이트)이고 `text`로 바꿔 바이트를 맞출 수 있다.
import {
  INTERIOR_CONTACT_MAX_LENGTH,
  INTERIOR_ITEM_MAX_COUNT,
  INTERIOR_ITEM_MEMO_MAX_LENGTH,
  INTERIOR_PAYMENT_LABEL_MAX_LENGTH,
  INTERIOR_PAYMENT_MAX_COUNT,
  INTERIOR_PLAN_NAME_MAX_LENGTH,
  INTERIOR_QUOTE_MAX_COUNT,
  INTERIOR_QUOTE_MEMO_MAX_LENGTH,
  INTERIOR_SPACE_MAX_COUNT,
  INTERIOR_SPACE_NAME_MAX_LENGTH,
  INTERIOR_TRADE_MAX_LENGTH,
  INTERIOR_VENDOR_MAX_LENGTH,
  MAX_WON,
} from "../lib/constants/interiorPlan";
import { MAX_AMOUNT } from "../lib/utils/amount";

import type { InteriorItem, InteriorPlanWithItems } from "../lib/types/interiorPlan";

const WORST_TIME = "2026-12-15T00:00:00.000Z";

/** id 규칙 상한(64자). 번호를 세 자리로 채워 문자열 정렬이 번호 순서와 같다(서버 GET은 `createdAt, id` 순) */
const longId = (prefix: string, index: number) =>
  `${prefix}${String(index).padStart(3, "0")}`.padEnd(64, "x");

/** 길이(코드포인트)만큼 한글 */
export const koreanText = (length: number) => "가".repeat(length);

/** 크기 최악 계획. `text`는 칸마다 그 길이(코드포인트)의 글자를 앞 칸부터 차례로 만든다 */
export function makeWorstPlan(
  id: string,
  text: (length: number) => string = koreanText,
): InteriorPlanWithItems {
  const name = text(INTERIOR_PLAN_NAME_MAX_LENGTH);
  const spaces = Array.from({ length: INTERIOR_SPACE_MAX_COUNT }, (_, index) => ({
    id: longId("s", index),
    name: text(INTERIOR_SPACE_NAME_MAX_LENGTH),
  }));
  const items = Array.from({ length: INTERIOR_ITEM_MAX_COUNT }, (_, index): InteriorItem => {
    const trade = text(INTERIOR_TRADE_MAX_LENGTH);
    const quotes = Array.from({ length: INTERIOR_QUOTE_MAX_COUNT }, (_, quote) => ({
      id: longId("q", quote),
      vendor: text(INTERIOR_VENDOR_MAX_LENGTH),
      contact: text(INTERIOR_CONTACT_MAX_LENGTH),
      amountWon: MAX_WON,
      memo: text(INTERIOR_QUOTE_MEMO_MAX_LENGTH),
    }));
    const payments = Array.from({ length: INTERIOR_PAYMENT_MAX_COUNT }, (_, payment) => ({
      id: longId("pay", payment),
      label: text(INTERIOR_PAYMENT_LABEL_MAX_LENGTH),
      amount: MAX_AMOUNT,
      dueDate: "2026-12-20",
      isPaid: false,
    }));
    return {
      id: longId("i", index),
      spaceId: spaces[index % spaces.length].id,
      trade,
      budget: MAX_AMOUNT,
      quotes,
      confirmedQuoteId: quotes[0].id,
      payments,
      status: "inProgress",
      startDate: "2026-12-01",
      endDate: "2026-12-31",
      memo: text(INTERIOR_ITEM_MEMO_MAX_LENGTH),
      isOffBudget: true,
      createdAt: WORST_TIME,
      updatedAt: WORST_TIME,
    };
  });
  return {
    id,
    name,
    budgetWon: MAX_WON,
    spaces,
    lineOrder: items.flatMap((item) => item.quotes!.map((quote) => `${item.id}:${quote.id}`)),
    createdAt: WORST_TIME,
    updatedAt: WORST_TIME,
    items,
  };
}
