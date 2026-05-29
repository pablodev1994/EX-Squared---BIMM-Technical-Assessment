import { Container, Typography } from "@mui/material";
import { useCars } from "@/hooks/useCars";
import { useCarFilters } from "@/hooks/useCarFilters";
import AddCarForm from "@/components/AddCarForm";
import CarList from "@/components/CarList";
import SearchAndSort from "@/components/SearchAndSort";

export default function App() {
  const { cars, loading, error, addCar, adding } = useCars();
  const filters = useCarFilters(cars);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom>
        Car Inventory Manager
      </Typography>

      <AddCarForm onSubmit={addCar} loading={adding} />

      <SearchAndSort
        search={filters.search}
        onSearchChange={filters.setSearch}
        yearFilter={filters.yearFilter}
        onYearFilterChange={filters.setYearFilter}
        availableYears={filters.availableYears}
        sortField={filters.sortField}
        onSortFieldChange={filters.setSortField}
        sortDirection={filters.sortDirection}
        onSortDirectionChange={filters.setSortDirection}
      />

      <CarList
        cars={filters.filteredCars}
        loading={loading}
        error={error}
      />
    </Container>
  );
}
