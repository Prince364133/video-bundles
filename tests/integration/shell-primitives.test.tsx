import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SkipToContent } from "@/components/navigation/SkipToContent";
import { Accordion } from "@/components/ui/Accordion";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";

describe("UI primitives and vibrant crimson shell", () => {
  it("renders Button and ButtonLink with correct defaults", () => {
    render(
      <div>
        <Button>Action Label</Button>
        <ButtonLink href="#preview-catalogue" variant="secondary">
          Jump to Preview
        </ButtonLink>
      </div>,
    );

    expect(screen.getByRole("button", { name: "Action Label" })).toHaveAttribute(
      "type",
      "button",
    );
    expect(
      screen.getByRole("link", { name: "Jump to Preview" }),
    ).toHaveAttribute("href", "#preview-catalogue");
  });

  it("renders Badge and Alert live region roles cleanly", () => {
    render(
      <div>
        <Badge tone="warning">Preview Only</Badge>
        <Alert tone="info" title="Notice">
          Commerce remains disabled.
        </Alert>
        <Alert tone="error" title="Warning">
          Restricted action.
        </Alert>
      </div>,
    );

    expect(screen.getByText("Preview Only")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Commerce remains disabled.",
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Restricted action.");
  });

  it("renders native Accordion details/summary without nested headings", () => {
    const { container } = render(
      <Accordion
        defaultOpenFirst
        items={[
          { id: "q1", question: "Preview status?", answer: "Under review." },
          { id: "q2", question: "Payments?", answer: "Disabled." },
        ]}
      />,
    );

    const summaries = container.querySelectorAll("summary");
    expect(summaries).toHaveLength(2);
    for (const summary of summaries) {
      expect(summary.querySelector("h1, h2, h3, h4, h5, h6")).toBeNull();
    }
  });

  it("renders SkipToContent, Header (with live crimson marquee & no drawer/sub-pages), and Footer", () => {
    const { container } = render(
      <div>
        <SkipToContent />
        <Header />
        <main id="main-content" tabIndex={-1}>
          Main
        </main>
        <Footer />
      </div>,
    );

    expect(
      screen.getByRole("link", { name: "Skip to main content" }),
    ).toHaveAttribute("href", "#main-content");

    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Open navigation menu/i }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    for (const link of Array.from(container.querySelectorAll("a"))) {
      const href = link.getAttribute("href") ?? "";
      expect(["#main-content", "/", "/#preview-catalogue", "#preview-catalogue"]).toContain(href);
    }

    expect(screen.queryByText(/₹149|₹199/i)).not.toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      /Non-transactional preview/i,
    );
  });
});
