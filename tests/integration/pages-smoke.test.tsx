import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import NotFound from "@/app/not-found";
import HomePage from "@/app/page";

describe("Single-page homepage compliance & 404 recovery", () => {
  it("renders HomePage with mandated copy, zero prohibited claims, and zero deleted sub-page links", () => {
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

    expect(container.innerHTML).not.toMatch(
      /₹149|₹199|₹1,999|40\+ video|drive\.google\.com|fbevents|180core/i,
    );

    const anchors = Array.from(container.querySelectorAll("a"));
    for (const anchor of anchors) {
      const href = anchor.getAttribute("href") ?? "";
      expect(href).not.toMatch(
        /^\/(catalogue|about|help|contact|legal-notices|admin|privacy|terms|refund-policy)(\/|$|\?)/i,
      );
    }
  });

  it("renders branded 404 NotFound recovery pointing back to /", () => {
    render(<NotFound />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("link", { name: /Return Home/i })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
