export type TFaqEntry = {
  id: string;
  question: string;
  answer: string;
  /* lowercase words or phrases used to match a user message */
  keywords: string[];
};

/* Approved answers about how KrishiHaat works. Keep them true to the app. */
const FAQ_ENTRIES: TFaqEntry[] = [
  {
    id: "how-to-pay",
    question: "When and how do I pay for a pre-order?",
    answer:
      "Place the pre-order, then use Pay Now under My Orders in your dashboard. You pay the full amount by card through Stripe, in BDT. The kilograms are reserved only after the payment is confirmed, not when the order is placed.",
    keywords: ["pay", "payment", "payment method", "card", "stripe", "bkash", "nagad", "rocket", "when do i pay", "how do i pay"],
  },
  {
    id: "sold-out",
    question: "What if the batch sells out before I pay?",
    answer:
      "If a batch runs out or closes before your payment completes, the order is cancelled and marked refund pending.",
    keywords: ["sold out", "sells out", "ran out", "run out", "refund pending"],
  },
  {
    id: "harvest-failure",
    question: "What happens if the harvest fails?",
    answer:
      "The operator can cancel the batch. All paid orders are marked refund pending and the farmer group arranges the refund.",
    keywords: ["harvest fails", "harvest failed", "crop fails", "flood", "batch cancelled", "refund", "money back"],
  },
  {
    id: "buyer-cancel",
    question: "Can I cancel my order?",
    answer:
      "The app has no option for buyers to cancel or edit an order.",
    keywords: ["cancel", "cancel order", "cancel my order", "change my order", "edit order"],
  },
  {
    id: "minimum-order",
    question: "Is there a minimum order?",
    answer:
      "Yes. Each batch sets its own minimum in kg. You can only order a whole number of kilograms.",
    keywords: ["minimum", "minimum order", "how many kg", "quantity"],
  },
  {
    id: "delivery",
    question: "What does delivery cost?",
    answer:
      "Each batch has its own delivery charge, added to the price of the kilograms. The batch page shows it.",
    keywords: ["delivery", "delivery charge", "delivery fee", "shipping"],
  },
  {
    id: "become-operator",
    question: "How do I become an operator?",
    answer:
      "Sign up with the Operator account type and add your farm or group name. You can start posting batches once an admin verifies you.",
    keywords: ["operator", "become an operator", "sell my", "verification", "verified"],
  },
  {
    id: "order-status",
    question: "What do the order statuses mean?",
    answer:
      "Pending means not paid yet. Confirmed means paid. Dispatched means the operator has sent the batch. Delivered means it has arrived. Cancelled means the order will not be fulfilled.",
    keywords: ["order status", "pending", "confirmed", "dispatched", "delivered"],
  },
];

function normalize(value: string) {
  return ` ${value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;
}

/* Returns the best-matching FAQ entries for a message, or an empty list */
function findMatchingFaqs(message: string, limit = 2): TFaqEntry[] {
  const text = normalize(message);

  return FAQ_ENTRIES.map((entry) => {
    const score = entry.keywords.reduce(
      (total, keyword) =>
        text.includes(normalize(keyword)) ? total + 1 : total,
      0,
    );
    return { entry, score };
  })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ entry }) => entry);
}

export { findMatchingFaqs };
