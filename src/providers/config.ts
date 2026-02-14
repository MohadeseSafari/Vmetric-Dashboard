import { endpointUrls } from "@/lib/endpointUrls";

const DUMMYJSON_DEFAULT_BASE_URL = endpointUrls.base.dummyjson;
const RAWG_DEFAULT_BASE_URL = endpointUrls.base.rawg;

const config = {
  APP_ENVIRONMENT: process.env.NODE_ENV ?? "production",
  DUMMYJSON_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL ?? DUMMYJSON_DEFAULT_BASE_URL,
  BASE_URL_API: process.env.NEXT_PUBLIC_BASE_URL ?? DUMMYJSON_DEFAULT_BASE_URL,
  RAWG_API_KEY:
    process.env.RAWG_API_KEY ??
    process.env.NEXT_PUBLIC_RAWG_KEY ??
    process.env.NEXT_PUBLIC_RAWG_API_KEY ??
    "",
  RAWG_BASE_URL:
    process.env.RAWG_BASE_URL ??
    process.env.NEXT_PUBLIC_RAWG_BASE_URL ??
    RAWG_DEFAULT_BASE_URL,
  CLIENT_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  CLIENT_API_WITH_CREDENTIALS: process.env.NEXT_PUBLIC_API_WITH_CREDENTIALS === "true",
  SERVER_API_BASE_URL: process.env.API_BASE_URL,
} as const;

export default config;
