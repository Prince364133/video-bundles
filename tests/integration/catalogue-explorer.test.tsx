import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { initialCatalogueRecords } from "@/data/catalogue";
import { CatalogueExplorer } from "@/components/catalogue/CatalogueExplorer";

describe("CatalogueExplorer safe placeholder filtering and non-transactional boundaries", () => {
  it("renders safe placeholder cards, filters by category and search, and supports empty reset", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <CatalogueExplorer items={initialCatalogueRecords} />,
    );

    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(
      initialCatalogueRecords.length,
    );
    expect(container.innerHTML).not.toContain("drive.google.com");
    expect(container.innerHTML).not.toContain("₹149");
    expect(container.innerHTML).not.toContain("₹199");

    await user.click(
      screen.getByRole("button", { name: /Date Nights/i }),
    );
    expect(screen.getByText("Lanterns After Dusk")).toBeInTheDocument();
    expect(
      screen.queryByText("Letters Across the Courtyard"),
    ).not.toBeInTheDocument();

    const searchInput = screen.getByLabelText(/Search placeholder catalogue/i);
    await user.type(searchInput, "nonexistent-match-xyz");
    expect(
      screen.getByRole("heading", {
        name: /No preview records match your current filter/i,
      }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Reset Filters/i }));
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(
      initialCatalogueRecords.length,
    );
  });
});
