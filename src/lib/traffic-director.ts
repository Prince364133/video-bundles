import "server-only";

export interface TrafficDirectorField {
  id: string;
  label: string;
  type: string;
  required: boolean;
  mapping: string | null;
}

export interface LeadSubmissionInput {
  fullName: string;
  email: string;
  phone?: string;
  subjectReason: string;
  subjectLabel: string;
  message: string;
  pageSource?: string;
}

export interface LeadSyncResult {
  synced: boolean;
  status: number;
  submissionId?: string;
  upstreamPhoneRequired?: boolean;
  message: string;
}

/**
 * Dynamically maps normalized form fields onto the live 180 Traffic Director form schema
 * without inventing synthetic phone numbers or exposing private REST keys.
 */
export function mapValuesToFormFields(
  fields: readonly TrafficDirectorField[],
  input: LeadSubmissionInput,
): {
  values: Record<string, string>;
  missingRequiredPhone: boolean;
} {
  const values: Record<string, string> = {};
  let missingRequiredPhone = false;

  const cleanPhone = (input.phone ?? "").trim();
  const formattedNote = `[Topic: ${input.subjectLabel}]\n${input.message.trim()}${
    input.pageSource ? `\n\nSource: ${input.pageSource}` : ""
  }`;

  for (const field of fields) {
    const mapping = (field.mapping ?? "").toLowerCase();
    const label = field.label.toLowerCase();
    const type = field.type.toUpperCase();

    if (mapping === "name" || label.includes("full name")) {
      values[field.id] = input.fullName.trim();
      continue;
    }

    if (mapping === "email" || type === "EMAIL") {
      values[field.id] = input.email.trim();
      continue;
    }

    if (mapping === "phone" || type === "PHONE") {
      if (cleanPhone.length > 0) {
        values[field.id] = cleanPhone;
      } else if (field.required) {
        missingRequiredPhone = true;
      }
      continue;
    }

    if (mapping === "company" || label.includes("company")) {
      values[field.id] = "Crimson Romance Preview Inquiry";
      continue;
    }

    if (type === "TEXTAREA" || label.includes("inquiry") || label.includes("detail")) {
      values[field.id] = formattedNote;
    }
  }

  return { values, missingRequiredPhone };
}

/**
 * Server-side submission proxy for 180 Traffic Director public form endpoint.
 */
export async function submitToTrafficDirector(
  input: LeadSubmissionInput,
  deps?: {
    fetchImpl?: typeof fetch;
    baseUrl?: string;
    slug?: string;
  },
): Promise<LeadSyncResult> {
  const fetchFn = deps?.fetchImpl ?? fetch;
  const cleanEnv = (v: string | undefined) =>
    (v ?? "").replace(/^\uFEFF/, "").trim();
  const baseUrl = (
    cleanEnv(deps?.baseUrl) ||
    cleanEnv(process.env.TD_FORM_API_BASE_URL) ||
    "https://api.180trafficdirector.pro"
  ).replace(/\/+$/, "");
  const slug = cleanEnv(deps?.slug) || cleanEnv(process.env.TD_FORM_SLUG);

  if (!slug) {
    return {
      synced: false,
      status: 503,
      message:
        "Support CRM form slug (TD_FORM_SLUG) is not configured in environment.",
    };
  }

  try {
    const schemaRes = await fetchFn(
      `${baseUrl}/api/public/forms/${encodeURIComponent(slug)}`,
      {
        method: "GET",
        cache: "no-store",
      },
    );

    if (!schemaRes.ok) {
      return {
        synced: false,
        status: 502,
        message: "Unable to load inquiry form schema from CRM desk.",
      };
    }

    const schemaJson = (await schemaRes.json()) as {
      data?: { form?: { fields?: TrafficDirectorField[] } };
    };
    const fields = schemaJson.data?.form?.fields ?? [];

    const { values, missingRequiredPhone } = mapValuesToFormFields(
      fields,
      input,
    );

    if (missingRequiredPhone) {
      return {
        synced: false,
        status: 422,
        upstreamPhoneRequired: true,
        message:
          "The support CRM currently marks Phone Number as required. Enter a phone number to sync, or send directly via Gmail Compose.",
      };
    }

    const submitRes = await fetchFn(
      `${baseUrl}/api/public/forms/${encodeURIComponent(slug)}/submit`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          values,
          referrer: input.pageSource || undefined,
        }),
        cache: "no-store",
      },
    );

    if (!submitRes.ok) {
      return {
        synced: false,
        status: submitRes.status,
        message:
          "Background CRM submission could not be completed; your Gmail draft remains ready to send directly.",
      };
    }

    const submitJson = (await submitRes.json().catch(() => ({}))) as {
      data?: { id?: string; submissionId?: string };
    };

    return {
      synced: true,
      status: 201,
      submissionId:
        submitJson.data?.submissionId ?? submitJson.data?.id ?? undefined,
      message: "Inquiry logged cleanly with our support desk.",
    };
  } catch {
    return {
      synced: false,
      status: 502,
      message:
        "Support CRM service is temporarily unreachable; you can still send directly via Gmail Compose.",
    };
  }
}
