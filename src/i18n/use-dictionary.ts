"use client";

import { useTranslations } from "next-intl";

export function useDictionary(namespace?: string) {
  return useTranslations(namespace);
}
