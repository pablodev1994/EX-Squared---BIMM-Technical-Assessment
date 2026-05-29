import {
  Card,
  CardContent,
  CardMedia,
  Typography,
} from "@mui/material";
import type { Car } from "@/types";
import { useResponsiveImage } from "@/hooks/useResponsiveImage";

interface CarCardProps {
  car: Car;
}

export default function CarCard({ car }: CarCardProps) {
  const imageSrc = useResponsiveImage(car);

  return (
    <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <CardMedia
        component="img"
        height="200"
        image={imageSrc}
        alt={`${car.year} ${car.make} ${car.model}`}
        sx={{ objectFit: "cover" }}
      />
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6" component="h2" gutterBottom>
          {car.year} {car.make} {car.model}
        </Typography>
        <Typography color="text.secondary">Color: {car.color}</Typography>
      </CardContent>
    </Card>
  );
}
