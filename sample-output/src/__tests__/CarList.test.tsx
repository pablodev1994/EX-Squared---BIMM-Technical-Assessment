import { render, screen } from "@testing-library/react";
import { ThemeProvider, createTheme } from "@mui/material";
import { describe, it, expect } from "vitest";
import CarList from "@/components/CarList";
import type { Car } from "@/types";

const cars: Car[] = [
  {
    id: "1",
    make: "Ford",
    model: "Mustang",
    year: 2025,
    color: "Red",
    mobile: "https://example.com/m.jpg",
    tablet: "https://example.com/t.jpg",
    desktop: "https://example.com/d.jpg",
  },
];

function renderWithTheme(ui: React.ReactElement) {
  return render(
    <ThemeProvider theme={createTheme()}>{ui}</ThemeProvider>
  );
}

describe("CarList", () => {
  it("shows loading state", () => {
    renderWithTheme(<CarList cars={[]} loading />);
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("shows error state", () => {
    renderWithTheme(
      <CarList cars={[]} error={new Error("Failed to load cars")} />
    );
    expect(screen.getByText("Failed to load cars")).toBeInTheDocument();
  });

  it("renders car cards on initial data", () => {
    renderWithTheme(<CarList cars={cars} />);
    expect(screen.getByText("2025 Ford Mustang")).toBeInTheDocument();
  });

  it("shows empty message when no cars", () => {
    renderWithTheme(<CarList cars={[]} />);
    expect(screen.getByText(/no cars match/i)).toBeInTheDocument();
  });
});
