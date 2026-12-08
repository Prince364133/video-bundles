import type { FaqEntry } from "@/types/catalogue";

export const helpFaqs: readonly FaqEntry[] = [
  {
    id: "preview-status",
    question: "Why is this platform currently marked as an Under-Review Preview?",
    answer:
      "Crimson Romance is operating strictly as a non-transactional design preview while legal counsel, content-rights documentation, performer consent verification, hosting-provider policies, and payment-processor approvals remain under formal review. No commercial catalogue is active for sale or streaming.",
    category: "platform",
  },
  {
    id: "can-i-purchase-or-stream",
    question: "Can I purchase an offer or watch commercial video content right now?",
    answer:
      "No. Checkout, payment processing, and media playback/delivery are completely disabled in this preview. Preview cards use safe, non-explicit editorial placeholders solely to present our brand direction.",
    category: "platform",
  },
  {
    id: "editorial-standards",
    question: "What editorial and consent standards govern future submissions?",
    answer:
      "Any future submission must pass documented rights ownership verification, verified adult performer age checks, documented informed consent, independent legal review, territory clearance, written hosting-provider acceptance, and written payment-provider approval.",
    category: "standards",
  },
  {
    id: "privacy-data-minimisation",
    question: "What personal information does this preview collect?",
    answer:
      "This homepage preview collects zero user registrations, loads zero third-party advertising pixels, and contains no active forms or payment flows.",
    category: "privacy",
  },
  {
    id: "future-payments-and-hosting",
    question: "Which payment and media providers are currently integrated?",
    answer:
      "None are active. Payment processing and media delivery remain completely disabled until each provider's compliance team reviews the finalized business model and issues written approval.",
    category: "platform",
  },
] as const;
