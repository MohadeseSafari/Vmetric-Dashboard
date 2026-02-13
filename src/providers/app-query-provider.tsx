"use client";

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider
} from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { normalizeError, type NormalizedError } from "@/src/lib/http/error";
import { toastError } from "@/src/lib/toast/toast";

type ToastErrorFn = (
  error: NormalizedError
) => string | null | undefined | false;

export type ToastErrorMeta = {
  toastError?: boolean | ToastErrorFn;
};

declare module "@tanstack/react-query" {
  interface Register {
    queryMeta: ToastErrorMeta;
    mutationMeta: ToastErrorMeta;
  }
}

type AppQueryProviderProps = {
  children: ReactNode;
};

function resolveToastPayload(
  rawError: unknown,
  meta: ToastErrorMeta | undefined
): NormalizedError | null {
  if (meta?.toastError === false) {
    return null;
  }

  const normalized = normalizeError(rawError);

  if (typeof meta?.toastError === "function") {
    const customMessage = meta.toastError(normalized);
    if (!customMessage) {
      return null;
    }

    return {
      ...normalized,
      message: customMessage
    };
  }

  return normalized;
}

function createAppQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        const payload = resolveToastPayload(error, query.meta);
        if (payload) {
          toastError(payload);
        }
      }
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        const payload = resolveToastPayload(error, mutation.meta);
        if (payload) {
          toastError(payload);
        }
      }
    }),
    defaultOptions: {
      queries: {
        retry: 1,
        refetchOnWindowFocus: false
      },
      mutations: {
        retry: 0
      }
    }
  });
}

export default function AppQueryProvider({ children }: AppQueryProviderProps) {
  const [queryClient] = useState(createAppQueryClient);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
