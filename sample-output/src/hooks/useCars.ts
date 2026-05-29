import { useQuery, useMutation } from "@apollo/client";
import { GET_CARS, ADD_CAR } from "@/graphql/queries";
import type { Car } from "@/types";

export function useCars() {
  const { data, loading, error, refetch } = useQuery<{ cars: Car[] }>(GET_CARS);
  const [addCarMutation, { loading: adding }] = useMutation(ADD_CAR, {
    refetchQueries: [{ query: GET_CARS }],
  });

  const addCar = async (input: {
    make: string;
    model: string;
    year: number;
    color: string;
  }) => {
    await addCarMutation({ variables: input });
  };

  return {
    cars: data?.cars ?? [],
    loading,
    error,
    refetch,
    addCar,
    adding,
  };
}
