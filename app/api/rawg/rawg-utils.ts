import { applyQueryParams, type QueryParams } from "@/lib/helper";
import config from "@/providers/config";
import axios from "axios";
import { NextResponse } from "next/server";

const RAWG_DEFAULT_BASE_URL = config.RAWG_BASE_URL;
const RAWG_FETCH_TIMEOUT_MS = 6_000;
const RAWG_AXIOS_TIMEOUT_MS = 15_000;
const RAWG_FETCH_FAILURE_COOLDOWN_MS = 120_000;
let preferAxiosUntil = 0;

const normalizeRawgBaseUrl = (rawBaseUrl?: string) => {
  const candidate = rawBaseUrl?.trim();
  if (!candidate) {
    return RAWG_DEFAULT_BASE_URL;
  }

  try {
    const url = new URL(candidate);
    const normalizedPath = url.pathname.replace(/\/+$/, "");

    if (!normalizedPath || normalizedPath === "/") {
      url.pathname = "/api";
    } else if (!normalizedPath.endsWith("/api")) {
      url.pathname = `${normalizedPath}/api`.replace(/\/{2,}/g, "/");
    } else {
      url.pathname = normalizedPath;
    }

    return url.toString().replace(/\/$/, "");
  } catch {
    return RAWG_DEFAULT_BASE_URL;
  }
};

const redactRawgUrl = (url: URL) => {
  const redacted = new URL(url.toString());
  if (redacted.searchParams.has("key")) {
    redacted.searchParams.set("key", "***");
  }
  return redacted.toString();
};

const RAWG_BASE_URL = normalizeRawgBaseUrl(config.RAWG_BASE_URL);
const RAWG_KEY = config.RAWG_API_KEY;

type RawgQueryParams = QueryParams;
const RAWG_QUERY_SKIP_KEYS = new Set<string>(["key"]);

type RawgTransportErrorDetails = {
  message: string;
  code?: string;
  cause?: string;
};

export class RawgProxyError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "RawgProxyError";
    this.status = status;
    this.details = details;
  }
}

const buildRawgUrl = (path: string, params?: RawgQueryParams) => {
  // Route handlers keep the RAWG key server-side.
  const normalizedPath = path.replace(/^\/+/, "");
  const normalizedBaseUrl = RAWG_BASE_URL.endsWith("/")
    ? RAWG_BASE_URL
    : `${RAWG_BASE_URL}/`;
  const url = new URL(normalizedPath, normalizedBaseUrl);
  url.searchParams.set("key", RAWG_KEY);
  applyQueryParams(url.searchParams, params, {
    skipKeys: RAWG_QUERY_SKIP_KEYS,
    scalarMode: "append"
  });
  return url;
};

const parseRawgBody = async (response: Response): Promise<unknown> => {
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

const resolveTransportErrorDetails = (error: unknown): RawgTransportErrorDetails => {
  if (!(error instanceof Error)) {
    return {
      message: "Unknown fetch error",
    };
  }

  const details: RawgTransportErrorDetails = {
    message: error.message,
  };

  const errorWithCode = error as Error & {
    code?: unknown;
  };
  if (typeof errorWithCode.code === "string" && errorWithCode.code.trim().length > 0) {
    details.code = errorWithCode.code;
  }

  if (error.cause && typeof error.cause === "object") {
    const cause = error.cause as {
      code?: unknown;
      message?: unknown;
      cause?: unknown;
    };

    if (!details.code && typeof cause.code === "string" && cause.code.trim().length > 0) {
      details.code = cause.code;
    }

    if (typeof cause.message === "string" && cause.message.trim().length > 0) {
      details.cause = cause.message;
    } else if (cause.cause && typeof cause.cause === "object") {
      const nestedCause = cause.cause as {
        message?: unknown;
      };

      if (
        typeof nestedCause.message === "string" &&
        nestedCause.message.trim().length > 0
      ) {
        details.cause = nestedCause.message;
      }
    }
  }

  return details;
};

const getFetchTimeoutSignal = (timeoutMs: number): AbortSignal | undefined => {
  const withTimeout = (
    AbortSignal as typeof AbortSignal & {
      timeout?: (milliseconds: number) => AbortSignal;
    }
  ).timeout;

  if (typeof withTimeout !== "function") {
    return undefined;
  }

  return withTimeout(timeoutMs);
};

const shouldPreferAxiosTransport = () => Date.now() < preferAxiosUntil;

const activateAxiosTransportFallback = () => {
  preferAxiosUntil = Date.now() + RAWG_FETCH_FAILURE_COOLDOWN_MS;
};

const clearAxiosTransportFallback = () => {
  preferAxiosUntil = 0;
};

const fetchRawgJsonViaAxios = async <T>(url: URL, path: string): Promise<T> => {
  try {
    const response = await axios.get<unknown>(url.toString(), {
      headers: {
        Accept: "application/json",
      },
      timeout: RAWG_AXIOS_TIMEOUT_MS,
    });

    return response.data as T;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const body = error.response?.data;

      if (typeof status === "number") {
        console.error("RAWG upstream returned non-OK response", {
          path,
          status,
          statusText: error.response?.statusText,
          url: redactRawgUrl(url),
          transport: "axios",
        });

        throw new RawgProxyError(
          resolveRawgErrorMessage(body, "RAWG request failed."),
          status,
          body
        );
      }
    }

    const transportError = resolveTransportErrorDetails(error);

    console.error("RAWG upstream request error", {
      path,
      url: redactRawgUrl(url),
      transport: "axios",
      error: transportError.message,
      code: transportError.code,
      cause: transportError.cause,
      timeoutMs: RAWG_AXIOS_TIMEOUT_MS,
    });

    throw new RawgProxyError("Failed to reach RAWG upstream.", 502);
  }
};

const resolveRawgErrorMessage = (body: unknown, fallback: string) => {
  if (typeof body === "string" && body.trim().length > 0) {
    return body;
  }

  if (typeof body === "object" && body !== null) {
    const payload = body as Record<string, unknown>;
    const message = payload.detail ?? payload.message ?? payload.error;
    if (typeof message === "string" && message.trim().length > 0) {
      return message;
    }
  }

  return fallback;
};

export const parseIdFromPathSegment = (rawValue: string) => {
  const parsedValue = Number(rawValue);
  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    return null;
  }

  return parsedValue;
};

export const requireRawgKey = () => {
  if (!RAWG_KEY) {
    throw new RawgProxyError(
      "Missing RAWG API key. Set RAWG_API_KEY.",
      500
    );
  }
};

export const fetchRawgJson = async <T>(args: {
  path: string;
  params?: RawgQueryParams;
  revalidate?: number;
}): Promise<T> => {
  requireRawgKey();
  const url = buildRawgUrl(args.path, args.params);
  const revalidate = args.revalidate ?? 300;

  if (shouldPreferAxiosTransport()) {
    return fetchRawgJsonViaAxios<T>(url, args.path);
  }

  let response: Response;

  try {
    response = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
      },
      signal: getFetchTimeoutSignal(RAWG_FETCH_TIMEOUT_MS),
      next: {
        revalidate,
      },
    });
    clearAxiosTransportFallback();
  } catch (error) {
    activateAxiosTransportFallback();
    const transportError = resolveTransportErrorDetails(error);

    console.error("RAWG upstream request error", {
      path: args.path,
      url: redactRawgUrl(url),
      transport: "fetch",
      error: transportError.message,
      code: transportError.code,
      cause: transportError.cause,
      timeoutMs: RAWG_FETCH_TIMEOUT_MS,
      fallbackTransport: "axios",
    });

    return fetchRawgJsonViaAxios<T>(url, args.path);
  }

  const body = await parseRawgBody(response);

  if (!response.ok) {
    console.error("RAWG upstream returned non-OK response", {
      path: args.path,
      status: response.status,
      statusText: response.statusText,
      url: redactRawgUrl(url),
    });

    throw new RawgProxyError(resolveRawgErrorMessage(body, "RAWG request failed."), response.status, body);
  }

  return body as T;
};

export const jsonError = (message: string, status: number, details?: unknown) => {
  return NextResponse.json(
    {
      message,
      details,
    },
    { status }
  );
};

export const jsonWithCache = <T>(
  payload: T,
  args?: {
    status?: number;
    sMaxAge?: number;
    staleWhileRevalidate?: number;
  }
) => {
  const sMaxAge = args?.sMaxAge ?? 300;
  const staleWhileRevalidate = args?.staleWhileRevalidate ?? Math.max(30, sMaxAge);

  return NextResponse.json(payload, {
    status: args?.status ?? 200,
    headers: {
      "Cache-Control": `public, s-maxage=${sMaxAge}, stale-while-revalidate=${staleWhileRevalidate}`,
    },
  });
};
