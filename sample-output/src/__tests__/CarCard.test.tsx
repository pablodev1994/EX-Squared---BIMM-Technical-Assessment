import { render, screen } from "@testing-library/react";
import { ThemeProvider, createTheme } from "@mui/material";
import { describe, it, expect } from "vitest";
import CarCard from "@/components/CarCard";
import type { Car } from "@/types";

const car: Car = {
  id: "1",
  make: "Toyota",
  model: "Camry",
  year: 2024,
  color: "Silver",
  mobile: "https://example.com/mobile.jpg",
  tablet: "https://example.com/tablet.jpg",
  desktop: "https://example.com/desktop.jpg",
};

function renderWithTheme(ui: React.ReactElement) {
  return render(
    <ThemeProvider theme={createTheme()}>{ui}</ThemeProvider>
  );
}

describe("CarCard", () => {
  it("renders car details", () => {
    renderWithTheme(<CarCard car={car} />);

    expect(screen.getByText("2024 Toyota Camry")).toBeInTheDocument();
    expect(screen.getByText("Color: Silver")).toBeInTheDocument();
    expect(screen.getByRole("img")).toHaveAttribute("alt", "2024 Toyota Camry");
  });
});
