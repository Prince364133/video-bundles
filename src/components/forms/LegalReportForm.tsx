"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import {
  LEGAL_REPORT_TYPES,
  validateLegalReportForm,
  type LegalReportErrorMap,
  type LegalReportInputValues,
} from "@/lib/validation";
import type { LegalReportType } from "@/types/catalogue";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/FormControls";

export function LegalReportForm({
  defaultContentId = "",
}: {
  defaultContentId?: string;
}) {
  const [values, setValues] = useState<LegalReportInputValues>({
    reportType: "LEGAL_TAKEDOWN",
    targetContentId: defaultContentId,
    reporterName: "",
    reporterEmail: "",
    details: "",
  });
  const [errors, setErrors] = useState<LegalReportErrorMap>({});
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  function updateField<K extends keyof LegalReportInputValues>(
    field: K,
    value: LegalReportInputValues[K],
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBannerError(null);
    setSubmittedRef(null);

    const check = validateLegalReportForm(values);
    if (!check.valid) {
      setErrors(check.errors);
      setBannerError("Please fix the highlighted fields before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/legal-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(check.normalized),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        reportId?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setBannerError(
          json.error ?? "Unable to record your legal request right now.",
        );
        return;
      }
      setSubmittedRef(json.reportId ?? "RECORDED");
      setValues({
        reportType: "LEGAL_TAKEDOWN",
        targetContentId: "",
        reporterName: "",
        reporterEmail: "",
        details: "",
      });
    } catch {
      setBannerError("Network error while logging legal request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      {submittedRef ? (
        <Alert tone="success" title="Legal / Removal Request Recorded">
          <p className="flex items-start gap-2">
            <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Your notice was logged for immediate compliance review under
              reference <code className="font-mono font-bold">{submittedRef}</code>.
              Disputed content remains unpublished/restricted pending resolution.
            </span>
          </p>
        </Alert>
      ) : null}

      <form
        noValidate
        onSubmit={handleSubmit}
        className="space-y-5 rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-6 shadow-[var(--shadow-card)] sm:p-8"
      >
        {bannerError ? (
          <Alert tone="error" title="Review Required" role="alert">
            {bannerError}
          </Alert>
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2">
          <Select
            id="legal-report-type"
            name="reportType"
            label="Request Category"
            required
            value={values.reportType}
            error={errors.reportType}
            options={LEGAL_REPORT_TYPES}
            onChange={(e) =>
              updateField("reportType", e.target.value as LegalReportType | "")
            }
          />

          <Input
            id="legal-target-id"
            name="targetContentId"
            label="Content ID or URL Reference (Optional)"
            placeholder="e.g. CR-0001 or /catalogue/..."
            value={values.targetContentId}
            error={errors.targetContentId}
            onChange={(e) => updateField("targetContentId", e.target.value)}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            id="legal-reporter-name"
            name="reporterName"
            label="Your Full Name or Representative"
            required
            value={values.reporterName}
            error={errors.reporterName}
            onChange={(e) => updateField("reporterName", e.target.value)}
          />

          <Input
            id="legal-reporter-email"
            name="reporterEmail"
            type="email"
            label="Reply Email Address"
            required
            value={values.reporterEmail}
            error={errors.reporterEmail}
            onChange={(e) => updateField("reporterEmail", e.target.value)}
          />
        </div>

        <Textarea
          id="legal-details"
          name="details"
          label="Basis of Notice or Removal Request"
          hint="Minimum 20 characters. Describe the affected record and legal/rights basis. Do not attach or paste government ID scans."
          required
          value={values.details}
          error={errors.details}
          onChange={(e) => updateField("details", e.target.value)}
        />

        <Button
          type="submit"
          size="lg"
          fullWidth
          disabled={submitting}
          aria-busy={submitting}
        >
          <ShieldAlert aria-hidden="true" className="h-4 w-4" />
          <span>
            {submitting
              ? "Recording Legal Notice…"
              : "Submit Legal / Removal Request"}
          </span>
        </Button>
      </form>
    </div>
  );
}
