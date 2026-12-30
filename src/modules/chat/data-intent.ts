import type { TRole } from "../../utils/enums.js";

/**
 * Account questions the chat can answer from the database. The intent decides
 * which scoped query runs; the language model never queries MongoDB itself.
 */
export type TChatDataIntent = "latest-order" | "latest-payment" | "none";

function normalize(value: string) {
  return ` ${value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;
}

function matchesAny(text: string, phrases: string[]) {
  return phrases.some((phrase) => text.includes(` ${phrase} `));
}

/*
 * A buyer can only ask about their own latest order. Policy questions
 * (cancel or refund my order) are left out, so they use the FAQ path.
 */
const BUYER_ORDER_PHRASES = [
  "my latest order",
  "my last order",
  "my recent order",
  "my order status",
  "my order details",
  "status of my order",
  "where is my order",
  "show my order",
  "find my order",
  "latest order",
  "last order",
  "recent order",
  "order status",
  "did i pay",
  "did i order",
  "what did i order",
  "my transaction",
  "my payment id",
  "transaction id",
  "payment id",
  "tran id",
  "last payment",
  "latest payment",
  "recent payment",
];

/* Operators see payments for their own batches, admins see all */
const STAFF_PAYMENT_PHRASES = [
  "latest payment",
  "last payment",
  "recent payment",
  "most recent payment",
  "last successful payment",
  "latest successful payment",
  "latest transaction",
  "last transaction",
  "recent transaction",
  "transaction id",
  "payment id",
  "tran id",
  "last paid",
  "latest paid",
];

function detectDataIntent(message: string, role: TRole): TChatDataIntent {
  const text = normalize(message);

  if (role === "user") {
    return matchesAny(text, BUYER_ORDER_PHRASES) ? "latest-order" : "none";
  }

  return matchesAny(text, STAFF_PAYMENT_PHRASES) ? "latest-payment" : "none";
}

export { detectDataIntent };
