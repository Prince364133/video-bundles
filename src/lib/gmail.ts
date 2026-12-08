export interface EmailDraftInput {
  to: string;
  subject: string;
  body: string;
}

export interface GmailComposeBuildResult {
  url: string;
  truncated: boolean;
}

export interface ContactDraftBodyInput {
  fullName: string;
  email: string;
  phone?: string;
  subjectLabel: string;
  message: string;
  pageSource?: string;
}

const MAX_SAFE_GMAIL_URL_LENGTH = 1900;

/**
 * Formats a clean, structured plain-text body for Gmail Compose / mailto drafts.
 */
export function formatContactDraftBody({
  fullName,
  email,
  phone,
  subjectLabel,
  message,
  pageSource,
}: ContactDraftBodyInput): string {
  const lines = [
    `Name: ${fullName.trim()}`,
    `Email: ${email.trim()}`,
  ];

  if (phone && phone.trim().length > 0) {
    lines.push(`Phone: ${phone.trim()}`);
  }

  lines.push(`Inquiry Topic: ${subjectLabel.trim()}`);

  if (pageSource && pageSource.trim().length > 0) {
    lines.push(`Submitted From: ${pageSource.trim()}`);
  }

  lines.push("", "Message:", message.trim());

  return lines.join("\n");
}

/**
 * Formats a clear subject line identifying brand + topic + sender.
 */
export function formatContactSubject(
  subjectLabel: string,
  fullName: string,
): string {
  return `[Crimson Romance] ${subjectLabel.trim()} — ${fullName.trim()}`;
}

/**
 * Builds an RFC-safe Gmail Web Compose URL using percent encoding (%20 spaces).
 */
export function buildGmailComposeUrl({
  to,
  subject,
  body,
}: EmailDraftInput): GmailComposeBuildResult {
  const cleanTo = to.trim();
  const cleanSubject = subject.trim();
  const cleanBody = body.trim();

  const buildUrl = (candidateBody: string) =>
    `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(cleanTo)}&su=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(candidateBody)}`;

  const fullUrl = buildUrl(cleanBody);
  if (fullUrl.length <= MAX_SAFE_GMAIL_URL_LENGTH) {
    return { url: fullUrl, truncated: false };
  }

  let low = 0;
  let high = cleanBody.length;
  let bestBody = "";
  const ellipsis = "\n… [message truncated; use Copy button for full text]";

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const candidate = `${cleanBody.slice(0, mid).trimEnd()}${ellipsis}`;
    if (buildUrl(candidate).length <= MAX_SAFE_GMAIL_URL_LENGTH) {
      bestBody = candidate;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return {
    url: buildUrl(bestBody || cleanBody.slice(0, 80)),
    truncated: true,
  };
}

/**
 * Builds a clean mailto: URL using percent-encoding (%20 spaces, never '+' literals).
 */
export function buildMailtoUrl({ to, subject, body }: EmailDraftInput): string {
  return `mailto:${encodeURIComponent(to.trim())}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(body.trim())}`;
}
