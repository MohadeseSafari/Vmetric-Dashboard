export type QueryPrimitive = string | number | boolean | null | undefined;

export type QueryValue = QueryPrimitive | QueryPrimitive[];

export type QueryParams = Record<string, QueryValue>;

type QueryScalarMode = "set" | "append";

type ApplyQueryParamsOptions = {
  skipKeys?: ReadonlySet<string>;
  scalarMode?: QueryScalarMode;
};

type ResolvePaginationOptions = {
  defaultPage: number;
  defaultPageSize: number;
  minPage?: number;
  minPageSize?: number;
  maxPageSize?: number;
};

type ResolveLimitSkipOptions = {
  defaultLimit: number;
  defaultSkip?: number;
  minLimit?: number;
  minSkip?: number;
  maxLimit?: number;
};

export type ResolvedPagination = {
  page: number;
  pageSize: number;
  skip: number;
  limit: number;
};

export type ResolvedLimitSkip = {
  limit: number;
  skip: number;
};

const isEmptyQueryValue = (value: QueryPrimitive) =>
  value === null || value === undefined || value === "";

const appendScalarQueryParam = (
  searchParams: URLSearchParams,
  key: string,
  value: QueryPrimitive,
  scalarMode: QueryScalarMode
) => {
  if (isEmptyQueryValue(value)) {
    return;
  }

  if (scalarMode === "append") {
    searchParams.append(key, String(value));
    return;
  }

  searchParams.set(key, String(value));
};

export const applyQueryParams = (
  searchParams: URLSearchParams,
  params?: QueryParams,
  options?: ApplyQueryParamsOptions
) => {
  if (!params) {
    return;
  }

  const skipKeys = options?.skipKeys;
  const scalarMode = options?.scalarMode ?? "set";

  for (const [key, value] of Object.entries(params)) {
    if (skipKeys?.has(key)) {
      continue;
    }

    if (Array.isArray(value)) {
      for (const item of value) {
        appendScalarQueryParam(searchParams, key, item, "append");
      }
      continue;
    }

    appendScalarQueryParam(searchParams, key, value, scalarMode);
  }
};

export const toQueryString = (
  params?: QueryParams,
  options?: ApplyQueryParamsOptions
) => {
  if (!params) {
    return "";
  }

  const searchParams = new URLSearchParams();
  applyQueryParams(searchParams, params, options);
  return searchParams.toString();
};

const normalizeInteger = (
  value: unknown,
  fallback: number,
  min: number,
  max?: number
) => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return fallback;
  }

  const integer = Math.floor(numeric);
  if (integer < min) {
    return fallback;
  }

  if (typeof max === "number" && integer > max) {
    return max;
  }

  return integer;
};

export const resolvePagination = (
  pageInput: unknown,
  pageSizeInput: unknown,
  options: ResolvePaginationOptions
): ResolvedPagination => {
  const page = normalizeInteger(
    pageInput,
    options.defaultPage,
    options.minPage ?? 1
  );
  const pageSize = normalizeInteger(
    pageSizeInput,
    options.defaultPageSize,
    options.minPageSize ?? 1,
    options.maxPageSize
  );

  return {
    page,
    pageSize,
    skip: (page - 1) * pageSize,
    limit: pageSize
  };
};

export const resolveLimitSkip = (
  limitInput: unknown,
  skipInput: unknown,
  options: ResolveLimitSkipOptions
): ResolvedLimitSkip => ({
  limit: normalizeInteger(
    limitInput,
    options.defaultLimit,
    options.minLimit ?? 1,
    options.maxLimit
  ),
  skip: normalizeInteger(
    skipInput,
    options.defaultSkip ?? 0,
    options.minSkip ?? 0
  )
});

export const parseNumericIdList = (values?: readonly string[] | string | null) => {
  if (!values) {
    return [] as string[];
  }

  const sourceValues = Array.isArray(values) ? values : [values];
  const uniqueIds = new Set<string>();

  for (const rawValue of sourceValues) {
    const value = rawValue.trim();
    if (!value) {
      continue;
    }

    for (const token of value.split(",")) {
      const candidate = token.trim();
      if (/^\d+$/.test(candidate)) {
        uniqueIds.add(candidate);
      }
    }
  }

  return [...uniqueIds];
};
