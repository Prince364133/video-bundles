"use client";

import { useSearchParams } from "next/navigation";
import { INQUIRY_REASON_OPTIONS, type InquiryReasonId } from "@/lib/validation";
import { ContactForm } from "./ContactForm";

const VALID_REASONS = new Set<string>(
  INQUIRY_REASON_OPTIONS.map((item) => item.value),
);

export function ContactFormFromParams() {
  const searchParams = useSearchParams();
  const rawReason = searchParams.get("reason") ?? "";
  const resolvedReason: InquiryReasonId = VALID_REASONS.has(rawReason)
    ? (rawReason as InquiryReasonId)
    : "general";

  return <ContactForm defaultReason={resolvedReason} pageSource="/contact" />;
}
