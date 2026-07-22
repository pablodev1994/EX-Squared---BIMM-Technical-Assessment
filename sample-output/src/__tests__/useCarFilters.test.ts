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
  {
    id: "3",
    make: "BMW",
    model: "3 Series",
    year: 2022,
    color: "Black",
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

    expect(result.current.filteredCars.map((c) => c.year)).toEqual([
      2024, 2023, 2022,
    ]);
  });

  it("sorts cars by year ascending", () => {
    const { result } = renderHook(() => useCarFilters(mockCars));

    act(() => {
      result.current.setSortField("year");
      result.current.setSortDirection("asc");
    });

    expect(result.current.filteredCars.map((c) => c.year)).toEqual([
      2022, 2023, 2024,
    ]);
  });

  it("sorts cars by make ascending", () => {
    const { result } = renderHook(() => useCarFilters(mockCars));

    act(() => {
      result.current.setSortField("make");
      result.current.setSortDirection("asc");
    });

    expect(result.current.filteredCars.map((c) => c.make)).toEqual([
      "BMW",
      "Honda",
      "Toyota",
    ]);
  });

  it("sorts cars by make descending", () => {
    const { result } = renderHook(() => useCarFilters(mockCars));

    act(() => {
      result.current.setSortField("make");
      result.current.setSortDirection("desc");
    });

    expect(result.current.filteredCars.map((c) => c.make)).toEqual([
      "Toyota",
      "Honda",
      "BMW",
    ]);
  });

  it("filters by year", () => {
    const { result } = renderHook(() => useCarFilters(mockCars));

    act(() => result.current.setYearFilter(2023));

    expect(result.current.filteredCars).toHaveLength(1);
    expect(result.current.filteredCars[0]?.make).toBe("Honda");
  });
});
