import config from "@/providers/config";
import { NextResponse } from "next/server";
import type { ZodError } from "zod";

type DummyJsonErrorPayload = {
  message?: unknown;
  error?: unknown;
};

const authCookieOptions = {
  httpOnly: true,
  secure: config.APP_ENVIRONMENT === "production",
  sameSite: "lax" as const,
  path: "/",
};

export const authCookieNames = {
  token: "token",
  accessToken: "accessToken",
  refreshToken: "refreshToken",
} as const;

const toMessage = (value: unknown): string | null => {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim();
  return normalized.length > 0 ? normalized : null;
};

export const invalidBodyResponse = (error: ZodError) => {
  const issue = error.issues[0];
  const path = issue?.path.join(".");
  const message = path ? `${path}: ${issue?.message}` : issue?.message;

  return NextResponse.json({ message: message || "Invalid request body." }, { status: 400 });
};

export const readJsonBody = async (request: Request): Promise<unknown> => {
  try {
    return await request.json();
  } catch {
    return null;
  }
};

const withJsonHeaders = (init: RequestInit): Headers => {
  const headers = new Headers(init.headers ?? {});

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return headers;
};

export const requestProviderApi = async (endpoint: string, init: RequestInit): Promise<Response> => {
  return fetch(`${config.BASE_URL_API}${endpoint}`, {
    ...init,
    headers: withJsonHeaders(init),
    cache: "no-store",
    credentials: "omit",
  });
};

export const readProviderErrorMessage = async (response: Response, fallback: string): Promise<string> => {
  try {
    const payload = (await response.json()) as DummyJsonErrorPayload;
    return toMessage(payload.message) ?? toMessage(payload.error) ?? fallback;
  } catch {
    return fallback;
  }
};

export const setAuthCookies = (response: NextResponse, tokens: { accessToken: string; refreshToken?: string }) => {
  response.cookies.set(authCookieNames.token, tokens.accessToken, authCookieOptions);
  response.cookies.set(authCookieNames.accessToken, tokens.accessToken, authCookieOptions);

  if (tokens.refreshToken) {
    response.cookies.set(authCookieNames.refreshToken, tokens.refreshToken, authCookieOptions);
  }
};

export const clearAuthCookies = (response: NextResponse) => {
  response.cookies.set(authCookieNames.token, "", {
    ...authCookieOptions,
    maxAge: 0,
  });
  response.cookies.set(authCookieNames.accessToken, "", {
    ...authCookieOptions,
    maxAge: 0,
  });
  response.cookies.set(authCookieNames.refreshToken, "", {
    ...authCookieOptions,
    maxAge: 0,
  });
};
