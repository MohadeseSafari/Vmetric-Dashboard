"use client";

import ErrorState from "@/src/components/common/error-state";
import { Avatar } from "@/src/components/ui/avatar/avatar";
import { Skeleton } from "@/src/components/ui/skeleton/skeleton";
import { useQuery } from "@tanstack/react-query";
import { useDictionary } from "@/i18n/use-dictionary";
import { getUsers } from "@/services/dummyjson";

export default function UsersClient() {
  const t = useDictionary("usersClient");
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["users"],
    queryFn: () => getUsers(8)
  });

  if (isLoading) {
    return (
      <div className="grid gap-4">
        <Skeleton className="h-8 w-56" />
        {Array.from({ length: 4 }, (_, index) => (
          <article key={index} className="flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-900">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-56" />
            </div>
          </article>
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <ErrorState
        title={t("error")}
        message={t("error")}
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }

  return (
    <div className="grid gap-5">
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
        {t("title")}
      </h1>
      {data.users.map((user) => (
        <article
          key={user.id}
          className="flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-900"
        >
          <Avatar src={user.image} name={`${user.firstName} ${user.lastName}`} alt={`${user.firstName} ${user.lastName}`} />
          <div>
            <p className="font-semibold text-neutral-900 dark:text-neutral-100">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">{user.email}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

