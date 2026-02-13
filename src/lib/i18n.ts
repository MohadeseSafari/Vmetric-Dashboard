export const supportedLangs = ["en", "fa"] as const;

export type Lang = (typeof supportedLangs)[number];

export const DEFAULT_LANG: Lang = "en";
export const LANG_COOKIE_NAME = "lang";
export const LANG_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

const supportedLangSet = new Set<Lang>(supportedLangs);

export function resolveLang(value?: string | null): Lang {
  const normalized = value?.trim().toLowerCase();

  if (!normalized) {
    return DEFAULT_LANG;
  }

  return supportedLangSet.has(normalized as Lang)
    ? (normalized as Lang)
    : DEFAULT_LANG;
}

export async function getServerLang(): Promise<Lang> {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();

  return resolveLang(cookieStore.get(LANG_COOKIE_NAME)?.value);
}

export function getClientLang(): Lang {
  if (typeof document === "undefined") {
    return DEFAULT_LANG;
  }

  const langCookie = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${LANG_COOKIE_NAME}=`));

  if (!langCookie) {
    return DEFAULT_LANG;
  }

  const rawValue = langCookie.slice(`${LANG_COOKIE_NAME}=`.length);
  return resolveLang(rawValue ? decodeURIComponent(rawValue) : undefined);
}