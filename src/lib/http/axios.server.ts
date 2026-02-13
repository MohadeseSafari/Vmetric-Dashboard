import "server-only";

import axios, {
  AxiosHeaders,
  type InternalAxiosRequestConfig
} from "axios";
import { cookies } from "next/headers";
import config from "@/providers/config";

const REQUEST_TIMEOUT_MS = 15_000;
const SERVER_API_BASE_URL = config.SERVER_API_BASE_URL;

if (!SERVER_API_BASE_URL) {
  throw new Error("Missing required environment variable: API_BASE_URL");
}

function setCookieHeader(
  config: InternalAxiosRequestConfig,
  cookieHeader: string
) {
  if (config.headers instanceof AxiosHeaders) {
    config.headers.set("Cookie", cookieHeader);
    return;
  }

  const headers = AxiosHeaders.from(config.headers ?? {});
  headers.set("Cookie", cookieHeader);
  config.headers = headers;
}

export const serverHttp = axios.create({
  baseURL: SERVER_API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  withCredentials: true
});

serverHttp.interceptors.request.use(async (config) => {
  try {
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.toString();

    if (cookieHeader) {
      setCookieHeader(config, cookieHeader);
    }
  } catch {
    // Skip cookie forwarding when request context is unavailable (for example, at build time).
  }

  return config;
});

serverHttp.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(error)
);
