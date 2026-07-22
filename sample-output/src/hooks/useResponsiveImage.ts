import { useMediaQuery } from "@mui/material";
import type { Car } from "@/types";

/** Exact viewport ranges from the product spec (not MUI default breakpoints). */
export function useResponsiveImage(car: Car): string {
  const isMobile = useMediaQuery("(max-width:640px)");
  const isTablet = useMediaQuery("(min-width:641px) and (max-width:1023px)");

  if (isMobile) return car.mobile;
  if (isTablet) return car.tablet;
  return car.desktop;
}
