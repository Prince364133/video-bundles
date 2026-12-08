import type { FaqEntry } from "@/types/catalogue";

export const helpFaqs: readonly FaqEntry[] = [
  {
    id: "preview-status",
    question: "Why is Crimson Romance presented as a non-transactional preview?",
    answer:
      "Crimson Romance showcases our Indian-English & Hinglish romantic editorial vision while legal counsel, distribution rights, performer consents, hosting-provider policies, and payment approvals remain unobtained. Zero commercial content is for sale or active streaming.",
    category: "platform",
  },
  {
    id: "can-i-purchase-or-stream",
    question: "Can I purchase an offer or watch commercial video content right now?",
    answer:
      "No. Checkout, payment processing, and media playback remain disabled. Every gallery card displays curated, non-explicit local visuals and conceptual Hinglish preview notes only.",
    category: "platform",
  },
  {
    id: "editorial-standards",
    question: "What standards govern future content and imagery?",
    answer:
      "Every submission must hold documented ownership rights, verified adult performer age checks, documented informed consent, independent legal review, territory clearance, and written hosting and payment-provider acceptance.",
    category: "standards",
  },
  {
    id: "privacy-data-minimisation",
    question: "What personal information does this homepage collect?",
    answer:
      "Zero user accounts, zero checkout forms, and zero third-party advertising trackers run on this page.",
    category: "privacy",
  },
  {
    id: "future-payments-and-hosting",
    question: "Which payment and media providers are currently integrated?",
    answer:
      "None are active. Payment and media API routes remain intentionally locked (503) until written provider approvals are formally received.",
    category: "platform",
  },
] as const;
