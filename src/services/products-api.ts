import { resolvePagination } from "@/lib/helper";
import { endpointUrls } from "@/lib/endpointUrls";
import { ApiClientError, apiClient, type ApiQueryParams } from "@/services/api-client";
import {
  DEFAULT_PRODUCTS_PAGE_SIZE,
  type Category,
  type Product,
  type ProductSortBy,
  type ProductsQueryParams,
  type ProductsResponse,
  type ProductsSource,
  type SortOrder
} from "@/types/products";

type RawProductsResponse = {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
};

type RawCategory = string | { slug?: string; name?: string; url?: string };

const POPULAR_CATEGORY_SLUGS = new Set([
  "smartphones",
  "laptops",
  "fragrances",
  "groceries",
  "home-decoration",
  "skin-care"
]);

function toDisplayName(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

function normalizeCategory(rawCategory: RawCategory): Category | null {
  if (typeof rawCategory === "string") {
    const slug = rawCategory.trim();
    if (!slug) {
      return null;
    }

    const name = toDisplayName(slug);
    return {
      slug,
      name,
      group: name.charAt(0).toUpperCase(),
      popular: POPULAR_CATEGORY_SLUGS.has(slug)
    };
  }

  const slug = rawCategory.slug?.trim();
  if (!slug) {
    return null;
  }

  const name = rawCategory.name?.trim() || toDisplayName(slug);

  return {
    slug,
    name,
    group: name.charAt(0).toUpperCase(),
    popular: POPULAR_CATEGORY_SLUGS.has(slug)
  };
}

function normalizeProductsResponse(
  raw: RawProductsResponse,
  source: ProductsSource,
  serverFiltered: boolean
): ProductsResponse {
  return {
    products: raw.products ?? [],
    total: raw.total ?? 0,
    skip: raw.skip ?? 0,
    limit: raw.limit ?? 0,
    source,
    serverFiltered
  };
}

function buildListParams(
  limit: number,
  skip: number,
  sortBy?: ProductSortBy,
  order?: SortOrder
): ApiQueryParams {
  return {
    limit,
    skip,
    sortBy,
    order: sortBy ? order ?? "asc" : undefined
  };
}

function sortProductsClientSide(
  products: Product[],
  sortBy?: ProductSortBy,
  order?: SortOrder
) {
  if (!sortBy) {
    return products;
  }

  const sorted = [...products];
  const direction = order === "desc" ? -1 : 1;

  sorted.sort((left, right) => {
    if (sortBy === "price") {
      return (left.price - right.price) * direction;
    }

    return left.title.localeCompare(right.title, undefined, { sensitivity: "base" }) * direction;
  });

  return sorted;
}

async function getSearchCategoryFallback(args: {
  q: string;
  category: string;
  limit: number;
  skip: number;
  sortBy?: ProductSortBy;
  order?: SortOrder;
  signal?: AbortSignal;
}) {
  const { q, category, limit, skip, sortBy, order, signal } = args;

  const preview = await apiClient.get<RawProductsResponse>(endpointUrls.provider.products.search, {
    params: {
      q,
      limit: 1,
      skip: 0,
      sortBy,
      order: sortBy ? order ?? "asc" : undefined
    },
    signal
  });

  if (!preview.total) {
    return normalizeProductsResponse(
      {
        products: [],
        total: 0,
        skip,
        limit
      },
      "search-category-client",
      false
    );
  }

  const allSearchResults = await apiClient.get<RawProductsResponse>(endpointUrls.provider.products.search, {
    params: {
      q,
      limit: preview.total,
      skip: 0,
      sortBy,
      order: sortBy ? order ?? "asc" : undefined
    },
    signal
  });

  // DummyJSON can't combine /search and /category, so we filter and paginate on the client.
  const filteredByCategory = allSearchResults.products.filter(
    (product) => product.category === category
  );
  const sorted = sortProductsClientSide(filteredByCategory, sortBy, order);
  const pagedProducts = sorted.slice(skip, skip + limit);

  return normalizeProductsResponse(
    {
      products: pagedProducts,
      total: sorted.length,
      skip,
      limit
    },
    "search-category-client",
    false
  );
}

export async function getCategories(signal?: AbortSignal): Promise<Category[]> {
  const data = await apiClient.get<RawCategory[]>(endpointUrls.provider.products.categories, { signal });

  return data
    .map((category) => normalizeCategory(category))
    .filter((category): category is Category => Boolean(category))
    .sort((left, right) => left.name.localeCompare(right.name));
}

export async function getProducts(
  params: ProductsQueryParams,
  signal?: AbortSignal
): Promise<ProductsResponse> {
  const q = params.q?.trim() ?? "";
  const category = params.category?.trim() ?? "";
  const { skip, limit } = resolvePagination(params.page, params.pageSize, {
    defaultPage: 1,
    defaultPageSize: DEFAULT_PRODUCTS_PAGE_SIZE
  });
  const listParams = buildListParams(limit, skip, params.sortBy, params.order);

  if (q && category) {
    return getSearchCategoryFallback({
      q,
      category,
      limit,
      skip,
      sortBy: params.sortBy,
      order: params.order,
      signal
    });
  }

  if (q) {
    const data = await apiClient.get<RawProductsResponse>(endpointUrls.provider.products.search, {
      params: {
        ...listParams,
        q
      },
      signal
    });

    return normalizeProductsResponse(data, "search", true);
  }

  if (category) {
    const data = await apiClient.get<RawProductsResponse>(
      endpointUrls.provider.products.categoryBySlug(category),
      {
        params: listParams,
        signal
      }
    );

    return normalizeProductsResponse(data, "category", true);
  }

  const data = await apiClient.get<RawProductsResponse>(endpointUrls.provider.products.root, {
    params: listParams,
    signal
  });

  return normalizeProductsResponse(data, "all", true);
}

export async function getProductById(
  productId: number,
  signal?: AbortSignal
): Promise<Product | null> {
  if (!Number.isInteger(productId) || productId < 1) {
    return null;
  }

  try {
    return await apiClient.get<Product>(endpointUrls.provider.products.byId(productId), { signal });
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) {
      return null;
    }

    throw error;
  }
}

