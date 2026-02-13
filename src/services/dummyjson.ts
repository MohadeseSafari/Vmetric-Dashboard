import { dummyjsonApi } from "@/lib/http";
import { endpointUrls } from "@/lib/endpointUrls";

export type DummyUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  image: string;
  company?: {
    name: string;
  };
};

export type DummyUsersResponse = {
  users: DummyUser[];
};

export type DummyProduct = {
  id: number;
  title: string;
  description: string;
  price: number;
  thumbnail: string;
  category: string;
};

export type DummyProductsResponse = {
  products: DummyProduct[];
};

export async function getUsers(limit = 8) {
  const { data } = await dummyjsonApi.get(endpointUrls.provider.users.root, { params: { limit } });
  return data as DummyUsersResponse;
}

export async function getProducts(limit = 8) {
  const { data } = await dummyjsonApi.get(endpointUrls.provider.products.root, { params: { limit } });
  return data as DummyProductsResponse;
}
