export type Faq = { topic: string; q: string; a: string };
export const FAQS: Faq[] = [
  { topic: "Orders", q: "Where is my order?", a: "Open Account, then Orders, and tap the order to see its progress." },
  { topic: "Orders", q: "It says delivered but I don't have it", a: "Check with your hostel porter or roommates, then chat with us with your order ID." },
  { topic: "Orders", q: "An item is missing from my order", a: "Chat with us with your order ID and say which item is missing. Keep the packaging." },
  { topic: "Returns", q: "How do I return an item?", a: "Request a return within 7 days of delivery. Chat with us with your order ID and the reason." },
  { topic: "Returns", q: "My item is damaged or not as described", a: "Take clear photos, keep the packaging and contact us within 7 days of delivery." },
  { topic: "Payments", q: "How can I pay?", a: "By bank transfer, card or USSD." },
  { topic: "Payments", q: "I see a charge I don't recognise", a: "Call your bank first if you think your card was used without permission, then tell us the amount and date." },
  { topic: "Safety", q: "Someone asked for my PIN or code", a: "We never ask for your card PIN, password or OTP. Do not share them. Give your delivery code only when you have the package." },
];
