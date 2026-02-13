import { QueryClient } from "@tanstack/react-query";

const defaultOptions = {
  queries: {
    staleTime: 1000 * 60 * 5,
    retry: 1,
    refetchOnWindowFocus: false
  }
};

export function createQueryClient() {
  return new QueryClient({ defaultOptions });
}
