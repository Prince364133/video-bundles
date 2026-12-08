import type { FaqEntry } from "@/types/catalogue";

export const helpFaqs: readonly FaqEntry[] = [
  {
    id: "preview-status",
    question: "Why is this platform currently marked as an Under-Review Preview?",
    answer:
      "Crimson Romance is operating strictly as a non-transactional design and governance preview while legal counsel, content-rights documentation, performer consent verification, hosting-provider policies, and payment-processor approvals remain under formal review. No commercial catalogue is active for sale or streaming.",
    category: "platform",
  },
  {
    id: "can-i-purchase-or-stream",
    question: "Can I purchase an offer or watch commercial video content right now?",
    answer:
      "No. Checkout, payment processing, and media playback/delivery are completely disabled in this preview. Catalogue cards use safe, non-explicit editorial placeholders solely to preview layout and content-governance structure.",
    category: "platform",
  },
  {
    id: "editorial-standards",
    question: "What editorial and consent standards govern future submissions?",
    answer:
      "Every item submitted to the administrative catalogue defaults to DRAFT and must pass rights ownership verification, verified adult performer age checks, documented informed consent, independent legal review, territory clearance, and written hosting-provider acceptance before becoming eligible for APPROVED status.",
    category: "standards",
  },
  {
    id: "privacy-data-minimisation",
    question: "What personal information does this preview collect?",
    answer:
      "Public browsing requires no user account and loads no third-party advertising pixels. When you submit an inquiry or legal removal request, only the contact details and description you intentionally provide are processed.",
    category: "privacy",
  },
  {
    id: "takedown-and-reporting",
    question: "How do rights holders or individuals submit a legal concern or removal request?",
    answer:
      "Visit our Legal Notices & Removal Requests page (/legal-notices) or Contact page (/contact). Disputed records can be immediately placed into SUSPENDED or REMOVED state with an immutable audit entry.",
    category: "legal",
  },
  {
    id: "future-payments-and-hosting",
    question: "Which payment and media providers are currently integrated?",
    answer:
      "None are active. Payment and media delivery remain intentionally disabled interface placeholders until each provider's compliance team reviews the exact business model and issues written approval.",
    category: "platform",
  },
] as const;
