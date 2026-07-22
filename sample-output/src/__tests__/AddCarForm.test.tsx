import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider, createTheme } from "@mui/material";
import { describe, it, expect, vi } from "vitest";
import AddCarForm from "@/components/AddCarForm";

function renderWithTheme(ui: React.ReactElement) {
  return render(
    <ThemeProvider theme={createTheme()}>{ui}</ThemeProvider>
  );
}

describe("AddCarForm", () => {
  it("submits a valid car", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    renderWithTheme(<AddCarForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/make/i), "Mazda");
    await user.type(screen.getByLabelText(/model/i), "MX-5");
    await user.type(screen.getByLabelText(/year/i), "2024");
    await user.type(screen.getByLabelText(/color/i), "Red");
    await user.click(screen.getByRole("button", { name: /add car/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      make: "Mazda",
      model: "MX-5",
      year: 2024,
      color: "Red",
    });
  });

  it("does not submit when required fields are empty", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    renderWithTheme(<AddCarForm onSubmit={onSubmit} />);
    await user.click(screen.getByRole("button", { name: /add car/i }));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects non-numeric year via form validation", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    renderWithTheme(<AddCarForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/make/i), "Ford");
    await user.type(screen.getByLabelText(/model/i), "Focus");
    await user.type(screen.getByLabelText(/year/i), "abc");
    await user.type(screen.getByLabelText(/color/i), "Blue");
    await user.click(screen.getByRole("button", { name: /add car/i }));

    expect(onSubmit).not.toHaveBeenCalled();
  });
});
