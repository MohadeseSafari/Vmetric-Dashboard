import AppQueryProvider from "@/providers/app-query-provider";
import UserDetailsClient from "@/src/components/users/user-details-client";

type LocalizedUserDetailsPageProps = {
  params: Promise<{
    id: string;
    locale: string;
  }>;
};

export default async function LocalizedUserDetailsPage({
  params
}: LocalizedUserDetailsPageProps) {
  const { id } = await params;
  const userId = Number(id);

  return (
    <AppQueryProvider>
      <UserDetailsClient userId={userId} />
    </AppQueryProvider>
  );
}

