import UsersPageClient from "@/src/components/users/users-page-client";
import { getDictionary } from "@/i18n/get-dictionary";
import { Suspense } from "react";

export default async function UsersPage() {
  const t = await getDictionary("usersPage");

  return (
    <Suspense fallback={null}>
      <UsersPageClient title={t("title")} subtitle={t("subtitle")} />
    </Suspense>
  );
}
