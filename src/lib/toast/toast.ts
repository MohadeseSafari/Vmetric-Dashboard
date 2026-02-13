"use client";

import { toast } from "sonner";
import type { NormalizedError } from "@/src/lib/http/error";

const TOAST_DEDUPE_WINDOW_MS = 2_000;
const recentErrors = new Map<string, number>();

function shouldDisplayToast(message: string, now: number): boolean {
  for (const [cachedMessage, timestamp] of recentErrors) {
    if (now - timestamp > TOAST_DEDUPE_WINDOW_MS) {
      recentErrors.delete(cachedMessage);
    }
  }

  const lastShownAt = recentErrors.get(message);
  if (typeof lastShownAt === "number" && now - lastShownAt < TOAST_DEDUPE_WINDOW_MS) {
    return false;
  }

  recentErrors.set(message, now);
  return true;
}

export function toastError(error: NormalizedError): void {
  if (typeof window === "undefined") {
    return;
  }

  const message = error.message.trim();
  if (!message) {
    return;
  }

  const now = Date.now();
  if (!shouldDisplayToast(message, now)) {
    return;
  }

  toast.error("Request failed", {
    description: message,
    duration: 5_000
  });
}
