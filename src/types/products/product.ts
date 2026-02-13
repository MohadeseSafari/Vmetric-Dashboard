export type ProductSortBy = "title" | "price";

export type SortOrder = "asc" | "desc";

export type ProductViewMode = "table" | "grid";

export const DEFAULT_PRODUCTS_PAGE = 1;

export const DEFAULT_PRODUCTS_PAGE_SIZE = 10;

export const PRODUCTS_PAGE_SIZE_OPTIONS = [10, 20, 30, 50] as const;

export type Product = {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage?: number;
  rating?: number;
  stock?: number;
  brand?: string;
  category: string;
  thumbnail: string;
  images?: string[];
};

export type Category = {
  slug: string;
  name: string;
  group: string;
  popular?: boolean;
};

export type ProductsQueryParams = {
  q?: string;
  category?: string;
  page: number;
  pageSize: number;
  sortBy?: ProductSortBy;
  order?: SortOrder;
};

export type ProductsSource =
  | "all"
  | "search"
  | "category"
  | "search-category-client";

export type ProductsResponse = {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
  source: ProductsSource;
  serverFiltered: boolean;
};
