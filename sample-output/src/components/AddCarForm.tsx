import { useState, type FormEvent } from "react";
import {
  Box,
  Button,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

interface AddCarFormProps {
  onSubmit: (car: {
    make: string;
    model: string;
    year: number;
    color: string;
  }) => Promise<void>;
  loading?: boolean;
}

export default function AddCarForm({ onSubmit, loading }: AddCarFormProps) {
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [color, setColor] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const yearNum = parseInt(year, 10);
    if (!make.trim() || !model.trim() || !color.trim() || Number.isNaN(yearNum)) {
      return;
    }
    await onSubmit({ make: make.trim(), model: model.trim(), year: yearNum, color: color.trim() });
    setMake("");
    setModel("");
    setYear("");
    setColor("");
  };

  return (
    <Paper sx={{ p: 3, mb: 4 }}>
      <Typography variant="h6" gutterBottom>
        Add Car
      </Typography>
      <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
        <TextField label="Make" value={make} onChange={(e) => setMake(e.target.value)} required />
        <TextField label="Model" value={model} onChange={(e) => setModel(e.target.value)} required />
        <TextField
          label="Year"
          type="number"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          required
          inputProps={{ min: 1900, max: 2100 }}
        />
        <TextField label="Color" value={color} onChange={(e) => setColor(e.target.value)} required />
        <Button type="submit" variant="contained" disabled={loading}>
          {loading ? "Adding…" : "Add Car"}
        </Button>
      </Box>
    </Paper>
  );
}
