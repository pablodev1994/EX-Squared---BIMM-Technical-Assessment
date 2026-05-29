import { renderHook, act } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { useCarFilters } from "@/hooks/useCarFilters";
import type { Car } from "@/types";

const mockCars: Car[] = [
  {
    id: "1",
    make: "Toyota",
    model: "Camry",
    year: 2024,
    color: "Silver",
    mobile: "",
    tablet: "",
    desktop: "",
  },
  {
    id: "2",
    make: "Honda",
    model: "Civic",
    year: 2023,
    color: "Blue",
    mobile: "",
    tablet: "",
    desktop: "",
  },
];

describe("useCarFilters", () => {
  it("filters cars by model search", () => {
    const { result } = renderHook(() => useCarFilters(mockCars));

    act(() => result.current.setSearch("civic"));

    expect(result.current.filteredCars).toHaveLength(1);
    expect(result.current.filteredCars[0]?.model).toBe("Civic");
  });

  it("sorts cars by year descending by default", () => {
    const { result } = renderHook(() => useCarFilters(mockCars));

    expect(result.current.filteredCars[0]?.year).toBe(2024);
    expect(result.current.filteredCars[1]?.year).toBe(2023);
  });

  it("filters by year", () => {
    const { result } = renderHook(() => useCarFilters(mockCars));

    act(() => result.current.setYearFilter(2023));

    expect(result.current.filteredCars).toHaveLength(1);
    expect(result.current.filteredCars[0]?.make).toBe("Honda");
  });
});
