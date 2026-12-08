import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SkipToContent } from "@/components/navigation/SkipToContent";
import { Accordion } from "@/components/ui/Accordion";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/FormControls";

vi.mock("next/navigation", () => ({
  usePathname: () => "/catalogue",
}));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  });
});

describe("UI primitives and Crimson Romance responsive shell", () => {
  it("renders Button and ButtonLink with correct defaults", () => {
    render(
      <div>
        <Button>Save Draft</Button>
        <ButtonLink href="/catalogue" variant="secondary">
          Explore Catalogue
        </ButtonLink>
      </div>,
    );

    expect(screen.getByRole("button", { name: "Save Draft" })).toHaveAttribute(
      "type",
      "button",
    );
    expect(
      screen.getByRole("link", { name: "Explore Catalogue" }),
    ).toHaveAttribute("href", "/catalogue");
  });

  it("renders Badge and Alert live region roles cleanly", () => {
    render(
      <div>
        <Badge tone="warning">Legal Review</Badge>
        <Alert tone="info" title="Preview notice">
          Commerce remains disabled.
        </Alert>
        <Alert tone="error" title="Validation error">
          Check required fields.
        </Alert>
      </div>,
    );

    expect(screen.getByText("Legal Review")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Commerce remains disabled.",
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Check required fields.",
    );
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

  it("wires Input, Select, and Textarea accessibility attributes", () => {
    render(
      <form>
        <Input
          id="full-name"
          label="Full Name"
          hint="Enter your preferred name."
          required
        />
        <Select
          id="reason"
          label="Enquiry Topic"
          error="Please choose an inquiry topic."
          placeholderOption="Select one..."
          options={[{ value: "general", label: "General" }]}
        />
        <Textarea id="notes" label="Notes" error="Message is too short." />
      </form>,
    );

    const nameInput = screen.getByLabelText(/Full Name/i);
    expect(nameInput).toHaveAttribute("aria-invalid", "false");
    expect(nameInput).toHaveAttribute("aria-describedby", "full-name-hint");

    const reasonSelect = screen.getByLabelText("Enquiry Topic");
    expect(reasonSelect).toHaveAttribute("aria-invalid", "true");
    expect(reasonSelect).toHaveAttribute("aria-describedby", "reason-error");
  });

  it("renders SkipToContent, Header (with MobileNavDrawer & active Catalogue), and Footer without purchase CTAs", async () => {
    const user = userEvent.setup();
    render(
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

    const primaryNav = screen.getByRole("navigation", { name: "Primary" });
    expect(
      within(primaryNav).getByRole("link", { name: "Catalogue" }),
    ).toHaveAttribute("aria-current", "page");

    expect(screen.queryByText(/₹149|₹199/i)).not.toBeInTheDocument();

    const menuButton = screen.getByRole("button", {
      name: /Open navigation menu/i,
    });
    await user.click(menuButton);
    expect(
      screen.getByRole("dialog", { name: /Mobile navigation/i }),
    ).toHaveAttribute("open");

    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      /Non-transactional preview/i,
    );
  });
});
