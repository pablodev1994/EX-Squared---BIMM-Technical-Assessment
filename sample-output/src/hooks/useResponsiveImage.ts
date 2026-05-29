import { useMediaQuery, useTheme } from "@mui/material";
import type { Car } from "@/types";

export function useResponsiveImage(car: Car): string {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between("sm", "lg"));

  if (isMobile) return car.mobile;
  if (isTablet) return car.tablet;
  return car.desktop;
}
