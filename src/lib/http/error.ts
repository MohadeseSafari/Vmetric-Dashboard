import { isAxiosError } from "axios";

export type NormalizedError = {
  message: string;
  code?: string;
  status?: number;
  details?: unknown;
};

type ApiErrorPayload = {
  message?: unknown;
  error?: unknown;
  code?: unknown;
  details?: unknown;
};

const DEFAULT_ERROR_MESSAGE = "Request failed. Please try again.";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function toMessage(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value : undefined;
}

function extractPayload(data: unknown): ApiErrorPayload | undefined {
  if (!isRecord(data)) {
    return undefined;
  }

  return data as ApiErrorPayload;
}

function extractMessage(payload: ApiErrorPayload | undefined): string | undefined {
  return toMessage(payload?.message) ?? toMessage(payload?.error);
}

function extractCode(payload: ApiErrorPayload | undefined): string | undefined {
  return typeof payload?.code === "string" ? payload.code : undefined;
}

export function normalizeError(error: unknown): NormalizedError {
  if (isAxiosError(error)) {
    const payload = extractPayload(error.response?.data);
    const status = error.response?.status;
    const message =
      extractMessage(payload) ?? toMessage(error.message) ?? DEFAULT_ERROR_MESSAGE;
    const code = extractCode(payload) ?? error.code;
    const details = payload?.details ?? error.response?.data;

    return {
      message,
      code,
      status,
      details
    };
  }

  if (error instanceof Error) {
    return {
      message: toMessage(error.message) ?? DEFAULT_ERROR_MESSAGE
    };
  }

  if (typeof error === "string") {
    return {
      message: toMessage(error) ?? DEFAULT_ERROR_MESSAGE
    };
  }

  return {
    message: DEFAULT_ERROR_MESSAGE,
    details: error
  };
}
