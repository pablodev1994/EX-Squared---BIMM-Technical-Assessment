import { Alert, Box, CircularProgress, Grid, Typography } from "@mui/material";
import type { Car } from "@/types";
import CarCard from "@/components/CarCard";

interface CarListProps {
  cars: Car[];
  loading?: boolean;
  error?: Error | null;
}

export default function CarList({ cars, loading, error }: CarListProps) {
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error.message}</Alert>;
  }

  if (cars.length === 0) {
    return (
      <Typography color="text.secondary" align="center" py={4}>
        No cars match your filters.
      </Typography>
    );
  }

  return (
    <Grid container spacing={3}>
      {cars.map((car) => (
        <Grid item xs={12} sm={6} md={4} key={car.id}>
          <CarCard car={car} />
        </Grid>
      ))}
    </Grid>
  );
}
