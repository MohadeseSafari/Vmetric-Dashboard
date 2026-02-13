import "server-only";
import { getTranslations } from "next-intl/server";

export async function getDictionary(namespace?: string) {
  return namespace ? getTranslations(namespace) : getTranslations();
}
