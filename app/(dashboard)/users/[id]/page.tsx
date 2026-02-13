import AppQueryProvider from "@/providers/app-query-provider";
import UserDetailsClient from "@/src/components/users/user-details-client";

type UserDetailsPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function UserDetailsPage({ params }: UserDetailsPageProps) {
  const { id } = await params;
  const userId = Number(id);

  return (
    <AppQueryProvider>
      <UserDetailsClient userId={userId} />
    </AppQueryProvider>
  );
}

