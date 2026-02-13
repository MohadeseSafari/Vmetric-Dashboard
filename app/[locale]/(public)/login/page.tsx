"use client";

import { BrandWithTextIcon } from "@/src/components/common/icon";
import { Button } from "@/src/components/ui/button/button";
import { Checkbox } from "@/src/components/ui/checkbox/checkbox";
import { Input } from "@/src/components/ui/input/input";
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
    <div className="h-dvh bg-linear-to-br from-neutral-100 via-white to-neutral-50 dark:from-neutral-950 dark:via-neutral-950 dark:to-neutral-900 lg:flex">
      <section className="relative h-full flex-1 basis-0 overflow-auto">
        <div className="login-enter relative z-10 flex min-h-full w-full flex-col justify-center px-6 py-16 sm:px-8">
          <div className="mx-auto flex w-full max-w-104 flex-col gap-7">
            <div className="login-item flex justify-center [animation-delay:100ms]">
              <Link
                href="#"
                className="inline-flex h-15 w-54 cursor-pointer items-center gap-1.5 text-neutral-900 outline-none dark:text-neutral-50 [&>svg]:h-16"
              >
                <BrandWithTextIcon />
              </Link>
            </div>
            <div className="mt-10 flex flex-col gap-10">
              <p className="login-item text-sm text-neutral-600 dark:text-neutral-300" style={{ animationDelay: "170ms" }}>
                {t("noAccount")}{" "}
                <Link
                  href="#"
                  className="font-medium text-neutral-800 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-primary-600 dark:text-neutral-100 dark:decoration-neutral-600 dark:hover:text-primary-300"
                >
                  {t("signUp")}
                </Link>
              </p>

              <h2 className="login-item text-3xl font-semibold text-neutral-900 dark:text-neutral-50" style={{ animationDelay: "230ms" }}>
                {t("title")}
              </h2>

              <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                <div className="fade-up flex flex-col space-y-1" style={{ animationDelay: "300ms" }}>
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

                <div className="fade-up flex flex-col space-y-1" style={{ animationDelay: "370ms" }}>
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

                <div className="fade-up flex items-center justify-between" style={{ animationDelay: "440ms" }}>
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

                <div className="fade-up pt-1" style={{ animationDelay: "510ms" }}>
                  <Button variant="primary" type="submit" size="lg" className="w-full" loading={loginMutation.isPending}>
                    {t("submit")}
                  </Button>
                </div>

                {formError ? (
                  <p className="fade-up pt-1 text-sm font-medium text-red-600" style={{ animationDelay: "545ms" }} role="alert">
                    {formError}
                  </p>
                ) : null}

                <div className="fade-up flex items-center gap-3 pt-2" style={{ animationDelay: "580ms" }}>
                  <div className="h-px flex-1 bg-neutral-300 dark:bg-neutral-700" />
                  <span className="text-sm text-neutral-600 dark:text-neutral-400">{t("continueWith")}</span>
                  <div className="h-px flex-1 bg-neutral-300 dark:bg-neutral-700" />
                </div>

                <div className="fade-up grid grid-cols-2 gap-3" style={{ animationDelay: "650ms" }}>
                  <Button
                    variant="secondary"
                    type="button"
                    className="dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800"
                    leftIcon={<FcGoogle className="h-4 w-4" aria-hidden="true" />}
                  >
                    {t("google")}
                  </Button>
                  <Button variant="dark" type="button" leftIcon={<FaGithub className="h-4 w-4" aria-hidden="true" />}>
                    {t("github")}
                  </Button>
                </div>

                <p className="fade-up pt-3 text-center text-sm text-neutral-600 dark:text-neutral-400" style={{ animationDelay: "720ms" }}>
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
        </div>
      </section>

      <aside className="relative hidden flex-[1.5_1_0%] items-center justify-center overflow-hidden bg-linear-to-t from-hero-from to-hero-to lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(#fff_1px,transparent_1px)] bg-size-[20px_20px] opacity-20 dark:opacity-15" />
        <div className="absolute inset-0 bg-linear-to-b from-black/0 to-black/20 dark:to-black/35" />

        <div className="relative z-10 text-center text-white">
          <div className="mx-auto w-90 -rotate-6 rounded-2xl border-10 border-white/90 p-4 shadow-2xl">
            <div className="h-40 rounded-xl bg-linear-to-r from-primary-300 to-primary-500" />
          </div>

          <h3 className="mt-8 text-3xl font-semibold leading-tight">
            {t("sideTitleLine1")}
            <br />
            {t("sideTitleLine2")}
          </h3>
        </div>
      </aside>
    </div>
  );
}

