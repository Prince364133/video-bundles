import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AboutPage from "@/app/about/page";
import CheckoutSuccessPage from "@/app/checkout/success/page";
import ContactPage from "@/app/contact/page";
import HelpPage from "@/app/help/page";
import HomePage from "@/app/page";
import LegalNoticesPage from "@/app/legal-notices/page";
import PrivacyPage from "@/app/privacy/page";
import RefundPolicyPage from "@/app/refund-policy/page";
import TermsPage from "@/app/terms/page";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/",
}));

describe("Public pages content compliance, single-h1, and disabled commerce", () => {
  it("renders HomePage with mandated copy, preview warning, zero ₹149/₹199/ebook claims, and zero tracking scripts", () => {
    const { container } = render(<HomePage />);

    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent(/Stories that bring people closer\./i);

    expect(
      screen.getByText(
        /A thoughtfully curated destination for romance, connection and meaningful experiences\./i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Non-Transactional Preview • Under Review/i),
    ).toBeInTheDocument();

    expect(container.innerHTML).not.toMatch(/₹149|₹199|₹1,999|40\+ video|drive\.google\.com|fbevents|180core/i);
  });

  it("renders AboutPage, HelpPage, ContactPage, and CheckoutSuccessPage cleanly", async () => {
    const aboutView = render(<AboutPage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    aboutView.unmount();

    const helpView = render(<HelpPage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    helpView.unmount();

    const contactView = render(<ContactPage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    contactView.unmount();

    const checkoutView = render(<CheckoutSuccessPage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      screen.getByText(/Checkout and media fulfillment are disabled/i),
    ).toBeInTheDocument();
    expect(checkoutView.container.innerHTML).not.toContain("drive.google.com");
    checkoutView.unmount();

    const legalNoticesEl = await LegalNoticesPage({
      searchParams: Promise.resolve({}),
    });
    const legalView = render(legalNoticesEl);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole("button", { name: /Submit Legal \/ Removal Request/i }),
    ).toBeInTheDocument();
    legalView.unmount();
  });

  it("renders Privacy, Terms, and Refund policy placeholders flagging unresolved owner/legal inputs", () => {
    for (const PageComp of [PrivacyPage, TermsPage, RefundPolicyPage]) {
      const view = render(<PageComp />);
      expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
      expect(
        screen.getAllByText(/\[MISSING_OWNER_INPUT:/i).length,
      ).toBeGreaterThanOrEqual(2);
      view.unmount();
    }
  });
});
