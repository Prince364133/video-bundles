import { describe, expect, it } from "vitest";
import {
  buildGmailComposeUrl,
  buildMailtoUrl,
  formatContactDraftBody,
  formatContactSubject,
} from "@/lib/gmail";
import {
  validateContactForm,
  validateCreateCataloguePayload,
  validateLegalReportForm,
} from "@/lib/validation";

describe("Gmail Web Compose URL & mailto builders", () => {
  it("formats Crimson Romance subjects and plain-text bodies accurately", () => {
    const subject = formatContactSubject("General Platform Enquiry", "Sam Rivera");
    expect(subject).toBe("[Crimson Romance] General Platform Enquiry — Sam Rivera");

    const body = formatContactDraftBody({
      fullName: "Sam Rivera",
      email: "sam@example.com",
      phone: "+91 98765 43210",
      subjectLabel: "General Platform Enquiry",
      message: "Question regarding your editorial standards preview.",
      pageSource: "/contact",
    });

    expect(body).toContain("Name: Sam Rivera");
    expect(body).toContain("Email: sam@example.com");
    expect(body).toContain("Submitted From: /contact");
  });

  it("builds valid percent-encoded Gmail compose and mailto URLs", () => {
    const gmail = buildGmailComposeUrl({
      to: "owner@example.com",
      subject: "Question & Help",
      body: "Hello!\nLine 2 with spaces & symbols",
    });

    expect(gmail.truncated).toBe(false);
    expect(gmail.url).toContain("to=owner%40example.com");
    expect(gmail.url).not.toContain("+");

    const mailto = buildMailtoUrl({
      to: "owner@example.com",
      subject: "Question & Help",
      body: "Body line",
    });
    expect(mailto).toBe(
      "mailto:owner%40example.com?subject=Question%20%26%20Help&body=Body%20line",
    );
  });
});

describe("Contact, Legal Report & Catalogue input validation", () => {
  it("validates contact form inputs cleanly", () => {
    const ok = validateContactForm({
      fullName: "Jordan Lee",
      email: "jordan@example.com",
      phone: "",
      subjectReason: "editorial-partnership",
      message: "Hello, reaching out regarding rights licensing standards.",
    });
    expect(ok.valid).toBe(true);

    const bad = validateContactForm({
      fullName: "A",
      email: "bad",
      phone: "123",
      subjectReason: "",
      message: "short",
    });
    expect(bad.valid).toBe(false);
    expect(Object.keys(bad.errors)).toHaveLength(5);
  });

  it("validates legal report submissions", () => {
    const bad = validateLegalReportForm({
      reportType: "",
      targetContentId: "",
      reporterName: "X",
      reporterEmail: "nope",
      details: "too brief",
    });
    expect(bad.valid).toBe(false);

    const ok = validateLegalReportForm({
      reportType: "COPYRIGHT",
      targetContentId: "CR-0001",
      reporterName: "Rights Counsel",
      reporterEmail: "counsel@example.org",
      details: "Submitting a formal verification query on placeholder CR-0001.",
    });
    expect(ok.valid).toBe(true);
  });

  it("validates catalogue draft creation payloads", () => {
    const bad = validateCreateCataloguePayload({
      internalTitle: "No",
      description: "Too short",
      contentSource: "X",
    });
    expect(bad.valid).toBe(false);

    const ok = validateCreateCataloguePayload({
      internalTitle: "Quiet Evening Walk",
      description: "A restrained romantic story placeholder under editorial review.",
      contentSource: "Studio A",
      categoryId: "date-night-experiences",
      approvedTerritories: ["in", "INVALID123"],
    });
    expect(ok.valid).toBe(true);
    expect(ok.data?.approvedTerritories).toEqual(["IN"]);
  });
});
