import {
  toQueryString as buildQueryString,
  type QueryParams,
  type QueryPrimitive,
  type QueryValue
} from "@/lib/helper";
import config from "@/providers/config";

const DEFAULT_API_BASE_URL = config.BASE_URL_API;

export type ApiQueryPrimitive = QueryPrimitive;

export type ApiQueryValue = QueryValue;

export type ApiQueryParams = QueryParams;

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type NormalizedApiError = {
  message: string;
  status?: number;
  code?: string;
  url: string;
  method: HttpMethod;
  details?: unknown;
};

export class ApiClientError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly url: string;
  readonly method: HttpMethod;
  readonly details?: unknown;
  readonly normalized: NormalizedApiError;

  constructor(normalized: NormalizedApiError) {
    super(normalized.message);
    this.name = "ApiClientError";
    this.status = normalized.status;
    this.code = normalized.code;
    this.url = normalized.url;
    this.method = normalized.method;
    this.details = normalized.details;
    this.normalized = normalized;
  }
}

export type ApiRequestOptions = {
  params?: ApiQueryParams;
  signal?: AbortSignal;
  controller?: AbortController;
  headers?: HeadersInit;
  body?: unknown;
  cache?: RequestCache;
};

export const toQueryString = (params?: ApiQueryParams) =>
  buildQueryString(params);

const isAbsoluteUrl = (path: string) => /^https?:\/\//i.test(path);

export const buildApiUrl = (
  path: string,
  params?: ApiQueryParams,
  baseUrl = DEFAULT_API_BASE_URL
) => {
  const queryString = toQueryString(params);

  if (isAbsoluteUrl(path)) {
    const url = new URL(path);

    if (queryString) {
      url.search = queryString;
    }

    return url.toString();
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  if (!baseUrl) {
    return queryString ? `${normalizedPath}?${queryString}` : normalizedPath;
  }

  const url = new URL(normalizedPath, baseUrl);

  if (queryString) {
    url.search = queryString;
  }

  return url.toString();
};

const parseResponseBody = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
};

const resolveErrorPayload = (
  body: unknown,
  status: number,
  url: string,
  method: HttpMethod
): NormalizedApiError => {
  let message = `Request failed with status ${status}.`;
  let code: string | undefined;

  if (typeof body === "string" && body.trim().length > 0) {
    message = body;
  } else if (typeof body === "object" && body !== null) {
    const payload = body as Record<string, unknown>;
    const payloadMessage = payload.message ?? payload.error;
    const payloadCode = payload.code;

    if (typeof payloadMessage === "string" && payloadMessage.trim().length > 0) {
      message = payloadMessage;
    }

    if (typeof payloadCode === "string" && payloadCode.trim().length > 0) {
      code = payloadCode;
    } else if (typeof payloadCode === "number") {
      code = String(payloadCode);
    }
  }

  return {
    message,
    status,
    code,
    url,
    method,
    details: body
  };
};

const resolveSignal = (options?: ApiRequestOptions) =>
  options?.signal ?? options?.controller?.signal;

const isJsonBody = (value: unknown) => {
  if (!value) {
    return false;
  }

  if (typeof FormData !== "undefined" && value instanceof FormData) {
    return false;
  }

  if (typeof Blob !== "undefined" && value instanceof Blob) {
    return false;
  }

  if (typeof URLSearchParams !== "undefined" && value instanceof URLSearchParams) {
    return false;
  }

  return true;
};

const buildHeaders = (options?: ApiRequestOptions) => {
  const headers = new Headers(options?.headers);
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }
  return headers;
};

const request = async <T>(
  method: HttpMethod,
  path: string,
  options?: ApiRequestOptions,
  baseUrl = DEFAULT_API_BASE_URL
): Promise<T> => {
  const url = buildApiUrl(path, options?.params, baseUrl);
  const headers = buildHeaders(options);
  const signal = resolveSignal(options);

  let body: BodyInit | undefined;
  if (options?.body !== undefined) {
    if (isJsonBody(options.body)) {
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
      body = JSON.stringify(options.body);
    } else {
      body = options.body as BodyInit;
    }
  }

  const response = await fetch(url, {
    method,
    headers,
    body,
    signal,
    cache: options?.cache
  });

  const responseBody = await parseResponseBody(response);

  if (!response.ok) {
    throw new ApiClientError(resolveErrorPayload(responseBody, response.status, url, method));
  }

  return (responseBody ?? {}) as T;
};

export const createAbortController = () => new AbortController();

export const createApiClient = (baseUrl = DEFAULT_API_BASE_URL) => ({
  get<T>(path: string, options?: Omit<ApiRequestOptions, "body">) {
    return request<T>("GET", path, options, baseUrl);
  },
  post<T>(path: string, options?: ApiRequestOptions) {
    return request<T>("POST", path, options, baseUrl);
  },
  put<T>(path: string, options?: ApiRequestOptions) {
    return request<T>("PUT", path, options, baseUrl);
  },
  patch<T>(path: string, options?: ApiRequestOptions) {
    return request<T>("PATCH", path, options, baseUrl);
  },
  delete<T>(path: string, options?: Omit<ApiRequestOptions, "body">) {
    return request<T>("DELETE", path, options, baseUrl);
  }
});

export const apiClient = createApiClient(DEFAULT_API_BASE_URL);
export const appApiClient = createApiClient("");
