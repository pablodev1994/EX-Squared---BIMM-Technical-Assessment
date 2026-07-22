import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useResponsiveImage } from "@/hooks/useResponsiveImage";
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

function mockMatchMedia(width: number) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => {
      const maxMatch = query.match(/max-width:\s*(\d+)px/);
      const minMatch = query.match(/min-width:\s*(\d+)px/);
      let matches = false;

      if (maxMatch && !query.includes("min-width")) {
        matches = width <= Number(maxMatch[1]);
      } else if (minMatch && maxMatch) {
        matches =
          width >= Number(minMatch[1]) && width <= Number(maxMatch[1]);
      } else if (minMatch) {
        matches = width >= Number(minMatch[1]);
      }

      return {
        matches,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      };
    }),
  });
}

describe("useResponsiveImage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns mobile image at ≤640px", () => {
    mockMatchMedia(640);
    const { result } = renderHook(() => useResponsiveImage(car));
    expect(result.current).toBe(car.mobile);
  });

  it("returns tablet image between 641px and 1023px", () => {
    mockMatchMedia(800);
    const { result } = renderHook(() => useResponsiveImage(car));
    expect(result.current).toBe(car.tablet);
  });

  it("returns desktop image at ≥1024px", () => {
    mockMatchMedia(1280);
    const { result } = renderHook(() => useResponsiveImage(car));
    expect(result.current).toBe(car.desktop);
  });
});
