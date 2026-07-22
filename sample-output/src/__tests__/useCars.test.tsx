import { renderHook, waitFor, act } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing";
import { describe, it, expect } from "vitest";
import type { ReactNode } from "react";
import { useCars } from "@/hooks/useCars";
import { GET_CARS, ADD_CAR } from "@/graphql/queries";
import type { Car } from "@/types";

const seedCars: Car[] = [
  {
    id: "1",
    make: "Toyota",
    model: "Camry",
    year: 2024,
    color: "Silver",
    mobile: "m",
    tablet: "t",
    desktop: "d",
  },
];

const getCarsMock = {
  request: { query: GET_CARS },
  result: { data: { cars: seedCars } },
};

describe("useCars", () => {
  it("loads cars on initial fetch", async () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <MockedProvider mocks={[getCarsMock]}>
        {children}
      </MockedProvider>
    );

    const { result } = renderHook(() => useCars(), { wrapper });

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.cars).toHaveLength(1);
    expect(result.current.cars[0]?.model).toBe("Camry");
    expect(result.current.error).toBeUndefined();
  });

  it("exposes GraphQL errors", async () => {
    const errorMock = {
      request: { query: GET_CARS },
      error: new Error("Network failed"),
    };

    const wrapper = ({ children }: { children: ReactNode }) => (
      <MockedProvider mocks={[errorMock]}>
        {children}
      </MockedProvider>
    );

    const { result } = renderHook(() => useCars(), { wrapper });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBeTruthy();
    expect(result.current.cars).toEqual([]);
  });

  it("adds a car via mutation", async () => {
    const addMock = {
      request: {
        query: ADD_CAR,
        variables: {
          make: "Mazda",
          model: "MX-5",
          year: 2024,
          color: "Red",
        },
      },
      result: {
        data: {
          addCar: {
            id: "99",
            make: "Mazda",
            model: "MX-5",
            year: 2024,
            color: "Red",
            mobile: "m",
            tablet: "t",
            desktop: "d",
          },
        },
      },
    };

    const refetchMock = {
      request: { query: GET_CARS },
      result: {
        data: {
          cars: [
            ...seedCars,
            {
              id: "99",
              make: "Mazda",
              model: "MX-5",
              year: 2024,
              color: "Red",
              mobile: "m",
              tablet: "t",
              desktop: "d",
            },
          ],
        },
      },
    };

    const wrapper = ({ children }: { children: ReactNode }) => (
      <MockedProvider mocks={[getCarsMock, addMock, refetchMock]}>
        {children}
      </MockedProvider>
    );

    const { result } = renderHook(() => useCars(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.addCar({
        make: "Mazda",
        model: "MX-5",
        year: 2024,
        color: "Red",
      });
    });

    await waitFor(() => {
      expect(result.current.cars.some((c) => c.model === "MX-5")).toBe(true);
    });
  });
});
