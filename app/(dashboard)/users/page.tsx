import UsersPageClient from "@/src/components/users/users-page-client";
import AppQueryProvider from "@/providers/app-query-provider";
import { Suspense } from "react";

export default function UsersPage() {
  return (
    <AppQueryProvider>
      <Suspense fallback={null}>
        <UsersPageClient />
      </Suspense>
    </AppQueryProvider>
  );
}


