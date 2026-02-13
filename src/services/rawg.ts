import "server-only";

import { headers } from "next/headers";
import { endpointUrls } from "@/lib/endpointUrls";
import config from "@/providers/config";
import type { GameListResponse, RawgGame } from "@/types/games/rawg";

export type RawgGameDetail = RawgGame;

export type RawgGamesResponse = {
  results: RawgGame[];
};

export const hasRawgKey = Boolean(config.RAWG_API_KEY) && config.RAWG_API_KEY !== "your_key";

type InternalApiRequestOptions = {
  revalidate?: number;
};

async function resolveAppOrigin() {
  const envBaseUrl =
    process.env.APP_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "");

  if (envBaseUrl) {
    return envBaseUrl.replace(/\/+$/, "");
  }

  const requestHeaders = await headers();
  const forwardedHost = requestHeaders.get("x-forwarded-host");
  const host = forwardedHost ?? requestHeaders.get("host");

  if (!host) {
    throw new Error("Unable to resolve app origin for RAWG proxy request.");
  }

  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  return `${protocol}://${host}`;
}

async function requestInternalRawg<T>(
  path: string,
  params?: Record<string, string | number | undefined>,
  options?: InternalApiRequestOptions
) {
  // Use internal proxy routes so the RAWG key never reaches the client.
  const origin = await resolveAppOrigin();
  const url = new URL(path, origin);

  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined || value === "") {
      continue;
    }
    url.searchParams.set(key, String(value));
  }

  const response = await fetch(url.toString(), {
    headers: {
      Accept: "application/json"
    },
    next: {
      revalidate: options?.revalidate ?? 300
    }
  });

  if (!response.ok) {
    throw new Error("Failed to fetch RAWG data from internal proxy.");
  }

  return (await response.json()) as T;
}

export async function getGames(pageSize = 8) {
  const payload = await requestInternalRawg<GameListResponse>(endpointUrls.internal.rawg.games, {
    page_size: pageSize,
    page: 1
  });

  return {
    results: payload.results ?? []
  } as RawgGamesResponse;
}

export async function getGame(id: string) {
  return requestInternalRawg<RawgGameDetail>(endpointUrls.internal.rawg.gameById(id), undefined, {
    revalidate: 600
  });
}

export async function getGamesCached(pageSize = 8) {
  try {
    return await getGames(pageSize);
  } catch {
    return { results: [] };
  }
}
