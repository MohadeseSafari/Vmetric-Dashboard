"use client";

import LoginHero from "@/src/components/auth/login-hero";
import { BrandWithTextIcon } from "@/src/components/common/icon";
import { Button } from "@/src/components/ui/button/button";
import { Checkbox } from "@/src/components/ui/checkbox/checkbox";
import { Input } from "@/src/components/ui/input/input";
import { Separator } from "@/src/components/ui/separator/separator";
import { authQueryKeys, login, me } from "@/features/auth/api/auth-client";
import { useDictionary } from "@/i18n/use-dictionary";
import { normalizeError } from "@/src/lib/http/error";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocale } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type SubmitEventHandler } from "react";
import { FaGithub } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { FiLock, FiUser } from "react-icons/fi";

type FieldErrors = {
  username: string | null;
  password: string | null;
};

export default function LoginPage() {
  const locale = useLocale();
  const router = useRouter();
  const queryClient = useQueryClient();
  const t = useDictionary("loginPage");

  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({
    username: null,
    password: null,
  });

  const loginMutation = useMutation({
    mutationFn: login,
    meta: { toastError: false },
    onMutate: () => {
      setFormError(null);
    },
    onError: (error) => {
      setFormError(normalizeError(error).message);
    },
    onSuccess: ({ user }) => {
      queryClient.setQueryData(authQueryKeys.me(), user);
      void queryClient.prefetchQuery({
        queryKey: authQueryKeys.me(),
        queryFn: me,
      });
      router.replace(`/${locale}/dashboard`);
    },
  });

  const handleSubmit: SubmitEventHandler<HTMLFormElement> | undefined = (event) => {
    event.preventDefault();

    const normalizedUsername = username.trim();
    const nextFieldErrors: FieldErrors = {
      username: normalizedUsername ? null : t("requiredError"),
      password: password ? null : t("requiredError"),
    };

    setFieldErrors(nextFieldErrors);

    if (nextFieldErrors.username || nextFieldErrors.password) {
      setFormError(null);
      return;
    }

    loginMutation.mutate({
      username: normalizedUsername,
      password,
    });
  };

  return (
    <div className="relative min-h-dvh bg-linear-to-br from-neutral-100 via-white to-neutral-50 dark:from-neutral-950 dark:via-neutral-950 dark:to-neutral-900 lg:grid lg:h-dvh lg:grid-cols-2 lg:overflow-hidden">
      <section className="relative flex min-h-dvh items-start justify-center px-4 py-5 sm:px-6 sm:py-6 lg:h-dvh lg:items-center lg:overflow-hidden lg:px-10 lg:py-8">
        <div className="login-enter w-full max-w-md lg:max-h-[calc(100dvh-2.5rem)]">
          <div className="flex flex-col gap-5 lg:gap-4">
            <div className="login-item flex justify-center" style={{ animationDelay: "70ms" }}>
              <Link
                href="#"
                className="inline-flex h-11 w-40 cursor-pointer items-center text-neutral-900 outline-none dark:text-neutral-50 sm:h-12 sm:w-44 lg:h-11 lg:w-44 [&>svg]:h-full"
              >
                <BrandWithTextIcon />
              </Link>
            </div>

            <p className="login-item text-sm text-neutral-600 dark:text-neutral-300" style={{ animationDelay: "120ms" }}>
              {t("noAccount")}{" "}
              <Link
                href="#"
                className="font-medium text-neutral-800 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-primary-600 dark:text-neutral-100 dark:decoration-neutral-600 dark:hover:text-primary-300"
              >
                {t("signUp")}
              </Link>
            </p>

            <h2 className="login-item text-[2rem] font-semibold leading-tight text-neutral-900 dark:text-neutral-50" style={{ animationDelay: "180ms" }}>
              {t("title")}
            </h2>

            <form className="space-y-3.5 sm:space-y-4" onSubmit={handleSubmit} noValidate>
              <div className="fade-up flex flex-col space-y-1" style={{ animationDelay: "250ms" }}>
                <label htmlFor="login-username" className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  {t("usernameLabel")}
                </label>
                <Input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  placeholder={t("usernamePlaceholder")}
                  size="md"
                  isRequired
                  isInvalid={Boolean(fieldErrors.username)}
                  errorText={fieldErrors.username ?? undefined}
                  value={username}
                  isDisabled={loginMutation.isPending}
                  onChange={(event) => {
                    setUsername(event.target.value);
                    if (fieldErrors.username) {
                      setFieldErrors((current) => ({ ...current, username: null }));
                    }
                  }}
                  startAdornment={<FiUser className="h-4 w-4 text-neutral-500" aria-hidden="true" />}
                />
              </div>

              <div className="fade-up flex flex-col space-y-1" style={{ animationDelay: "320ms" }}>
                <label htmlFor="login-password" className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  {t("passwordLabel")}
                </label>
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder={t("passwordPlaceholder")}
                  size="md"
                  isRequired
                  isInvalid={Boolean(fieldErrors.password)}
                  errorText={fieldErrors.password ?? undefined}
                  value={password}
                  isDisabled={loginMutation.isPending}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((current) => ({ ...current, password: null }));
                    }
                  }}
                  startAdornment={<FiLock className="h-4 w-4 text-neutral-500" aria-hidden="true" />}
                />
              </div>

              <div className="fade-up flex items-center justify-between gap-3 pt-0.5" style={{ animationDelay: "390ms" }}>
                <Checkbox
                  defaultChecked
                  colorScheme="brand"
                  size="md"
                  containerProps={{ m: 0, w: "auto" }}
                  className="text-sm font-semibold text-neutral-900 dark:text-neutral-100"
                  label={t("rememberMe")}
                />
                <Link className="text-sm font-medium text-neutral-800 transition-colors hover:text-primary-600 dark:text-neutral-200 dark:hover:text-primary-300" href="#">
                  {t("forgotPassword")}
                </Link>
              </div>

              <div className="fade-up pt-0.5" style={{ animationDelay: "460ms" }}>
                <Button variant="primary" type="submit" size="md" className="w-full" loading={loginMutation.isPending}>
                  {t("submit")}
                </Button>
              </div>

              {formError ? (
                <p className="fade-up pt-0.5 text-sm font-medium text-red-600" style={{ animationDelay: "490ms" }} role="alert">
                  {formError}
                </p>
              ) : null}

              <div className="fade-up flex items-center gap-2.5 pt-1" style={{ animationDelay: "520ms" }}>
                <Separator className="flex-1 bg-neutral-300 dark:bg-neutral-700" />
                <span className="text-sm text-neutral-600 dark:text-neutral-400">{t("continueWith")}</span>
                <Separator className="flex-1 bg-neutral-300 dark:bg-neutral-700" />
              </div>

              <div className="fade-up grid grid-cols-2 gap-2.5" style={{ animationDelay: "580ms" }}>
                <Button
                  variant="secondary"
                  type="button"
                  size="md"
                  className="dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800"
                  leftIcon={<FcGoogle className="h-4 w-4" aria-hidden="true" />}
                >
                  {t("google")}
                </Button>
                <Button variant="dark" type="button" size="md" leftIcon={<FaGithub className="h-4 w-4" aria-hidden="true" />}>
                  {t("github")}
                </Button>
              </div>

              <p className="fade-up pt-1.5 text-center text-sm text-neutral-600 dark:text-neutral-400" style={{ animationDelay: "640ms" }}>
                {t("legalPrefix")}{" "}
                <Link
                  href="#"
                  className="font-medium text-neutral-800 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-primary-600 dark:text-neutral-100 dark:decoration-neutral-600 dark:hover:text-primary-300"
                >
                  {t("legalTerms")}
                </Link>
              </p>
            </form>
          </div>
        </div>
      </section>

      <LoginHero />
    </div>
  );
}

