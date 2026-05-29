import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import type { SortDirection, SortField } from "@/hooks/useCarFilters";

interface SearchAndSortProps {
  search: string;
  onSearchChange: (value: string) => void;
  yearFilter: number | "";
  onYearFilterChange: (value: number | "") => void;
  availableYears: number[];
  sortField: SortField;
  onSortFieldChange: (value: SortField) => void;
  sortDirection: SortDirection;
  onSortDirectionChange: (value: SortDirection) => void;
}

export default function SearchAndSort({
  search,
  onSearchChange,
  yearFilter,
  onYearFilterChange,
  availableYears,
  sortField,
  onSortFieldChange,
  sortDirection,
  onSortDirectionChange,
}: SearchAndSortProps) {
  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 2,
        mb: 3,
        alignItems: "flex-end",
      }}
    >
      <TextField
        label="Search by model"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        sx={{ minWidth: 200, flex: 1 }}
      />
      <FormControl sx={{ minWidth: 120 }}>
        <InputLabel id="year-filter-label">Year</InputLabel>
        <Select
          labelId="year-filter-label"
          label="Year"
          value={yearFilter === "" ? "" : String(yearFilter)}
          onChange={(e) => {
            const v = e.target.value;
            onYearFilterChange(v === "" ? "" : Number(v));
          }}
        >
          <MenuItem value="">All years</MenuItem>
          {availableYears.map((year) => (
            <MenuItem key={year} value={String(year)}>
              {year}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl sx={{ minWidth: 120 }}>
        <InputLabel id="sort-field-label">Sort by</InputLabel>
        <Select
          labelId="sort-field-label"
          label="Sort by"
          value={sortField}
          onChange={(e) => onSortFieldChange(e.target.value as SortField)}
        >
          <MenuItem value="year">Year</MenuItem>
          <MenuItem value="make">Make</MenuItem>
        </Select>
      </FormControl>
      <FormControl sx={{ minWidth: 120 }}>
        <InputLabel id="sort-dir-label">Order</InputLabel>
        <Select
          labelId="sort-dir-label"
          label="Order"
          value={sortDirection}
          onChange={(e) =>
            onSortDirectionChange(e.target.value as SortDirection)
          }
        >
          <MenuItem value="asc">Ascending</MenuItem>
          <MenuItem value="desc">Descending</MenuItem>
        </Select>
      </FormControl>
    </Box>
  );
}
