import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import NotFound from "@/app/not-found";
import HomePage from "@/app/page";

describe("Single-page homepage compliance & 404 recovery", () => {
  it("renders HomePage with mandated copy, Hinglish romance lines, 6 local gallery cards, and zero removed banners", () => {
    const { container } = render(<HomePage />);

    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent(/Stories that bring people closer\./i);

    expect(
      screen.getByText(
        /A thoughtfully curated destination for romance, connection and meaningful experiences\./i,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/Editorial Showcase • Live Hinglish Moods/i)).toBeInTheDocument();
    expect(screen.getByText(/Dil se dil tak/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Barish, Chai & Unkahe Alfaaz ☕❤️/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Pause live showcase rotation/i }),
    ).toBeInTheDocument();

    expect(
      screen.queryByText(/Preview Status Disclosure/i),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Commerce & public playback disabled/i),
    ).not.toBeInTheDocument();

    expect(container.innerHTML).not.toMatch(
      /₹149|₹199|₹1,999|40\+ video|drive\.google\.com|fbevents|180core/i,
    );

    const imgs = Array.from(container.querySelectorAll("img"));
    expect(imgs.length).toBeGreaterThanOrEqual(8);
    for (const img of imgs) {
      const src = decodeURIComponent(img.getAttribute("src") ?? "");
      expect(src).toMatch(/^(\/_next\/image\?url=)?\/images\/editorial\//);
    }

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
