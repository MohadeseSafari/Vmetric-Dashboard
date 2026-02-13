"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import ErrorState from "@/src/components/common/error-state";
import { Avatar } from "@/src/components/ui/avatar/avatar";
import { Button } from "@/src/components/ui/button/button";
import { Empty } from "@/src/components/ui/empty/empty";
import { Skeleton } from "@/src/components/ui/skeleton/skeleton";
import {
  useUserCartsQuery,
  useUserPostsQuery,
  useUserQuery,
  useUserTodosQuery
} from "@/hooks/use-user-query";

type UserDetailsClientProps = {
  userId: number;
};

type UserResourceTab = "posts" | "todos" | "carts";

function toDisplayName(firstName?: string, lastName?: string) {
  const fullName = `${firstName ?? ""} ${lastName ?? ""}`.trim();
  return fullName || "Unnamed user";
}

function toDateLabel(value?: string) {
  if (!value) {
    return "N/A";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit"
  });
}

function resolveUsersPath(pathname: string) {
  const segments = pathname
    .split("?")[0]
    .split("/")
    .filter(Boolean);

  if (segments.length <= 1) {
    return "/users";
  }

  return `/${segments.slice(0, -1).join("/")}`;
}

function DetailsSkeleton() {
  return (
    <section className="space-y-5">
      <Skeleton className="h-9 w-36" />
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-4">
          <Skeleton className="h-20 w-20 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-44" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-24 w-full rounded-xl" />
        ))}
      </div>
      <div className="rounded-xl border border-border bg-card p-5">
        <Skeleton className="mb-3 h-8 w-64" />
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="mb-2 h-14 w-full rounded-lg" />
        ))}
      </div>
    </section>
  );
}

function ResourceSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }, (_, index) => (
        <Skeleton key={index} className="h-16 w-full rounded-lg" />
      ))}
    </div>
  );
}

function DetailItem({
  label,
  value
}: {
  label: string;
  value: string | number;
}) {
  return (
    <article className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs uppercase tracking-wide text-neutral-500">{label}</p>
      <p className="mt-1 text-sm font-medium text-foreground">{value}</p>
    </article>
  );
}

export default function UserDetailsClient({ userId }: UserDetailsClientProps) {
  const pathname = usePathname();
  const usersHref = useMemo(() => resolveUsersPath(pathname), [pathname]);
  const [activeTab, setActiveTab] = useState<UserResourceTab>("posts");

  const userQuery = useUserQuery(userId, {
    meta: {
      toastError: false
    }
  });

  const postsQuery = useUserPostsQuery(userId, {
    enabled: activeTab === "posts",
    limit: 10,
    meta: {
      toastError: false
    }
  });

  const todosQuery = useUserTodosQuery(userId, {
    enabled: activeTab === "todos",
    limit: 10,
    meta: {
      toastError: false
    }
  });

  const cartsQuery = useUserCartsQuery(userId, {
    enabled: activeTab === "carts",
    limit: 10,
    meta: {
      toastError: false
    }
  });

  const isInitialLoading = userQuery.isLoading && !userQuery.data;
  const isInitialError = userQuery.isError && !userQuery.data;
  const user = userQuery.data;

  if (!Number.isInteger(userId) || userId < 1) {
    return (
      <section className="space-y-5">
        <Link
          href={usersHref}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-800 shadow-sm transition-colors duration-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to users
        </Link>
        <Empty
          title="Invalid user id"
          description="The requested user identifier is not valid."
        />
      </section>
    );
  }

  if (isInitialLoading) {
    return <DetailsSkeleton />;
  }

  if (isInitialError) {
    return (
      <ErrorState
        title="Could not load user details"
        message={
          userQuery.error instanceof Error
            ? userQuery.error.message
            : "Please try again. If this keeps happening, check your network connection."
        }
        onRetry={() => {
          void userQuery.refetch();
        }}
      />
    );
  }

  if (!user) {
    return (
      <section className="space-y-5">
        <Link
          href={usersHref}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-800 shadow-sm transition-colors duration-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to users
        </Link>
        <Empty
          title="User not found"
          description="The selected user no longer exists or could not be loaded."
        />
      </section>
    );
  }

  const fullName = toDisplayName(user.firstName, user.lastName);
  const address = [
    user.address?.address,
    user.address?.city,
    user.address?.state,
    user.address?.country
  ]
    .filter(Boolean)
    .join(", ");
  const company = [user.company?.name, user.company?.title]
    .filter(Boolean)
    .join(" - ");

  const activeResourceQuery =
    activeTab === "posts" ? postsQuery : activeTab === "todos" ? todosQuery : cartsQuery;

  const renderResourcePanel = () => {
    if (activeResourceQuery.isLoading && !activeResourceQuery.data) {
      return <ResourceSkeleton />;
    }

    if (activeResourceQuery.isError) {
      return (
        <ErrorState
          title={`Could not load user ${activeTab}`}
          message={
            activeResourceQuery.error instanceof Error
              ? activeResourceQuery.error.message
              : "Please try again."
          }
          onRetry={() => {
            void activeResourceQuery.refetch();
          }}
        />
      );
    }

    if (activeTab === "posts") {
      const posts = postsQuery.data?.posts ?? [];
      if (posts.length === 0) {
        return (
          <Empty
            title="No posts"
            description="This user does not have any posts."
          />
        );
      }

      return (
        <div className="space-y-2">
          {posts.map((post) => (
            <article
              key={post.id}
              className="rounded-lg border border-border bg-card p-4"
            >
              <p className="text-sm font-semibold text-foreground">{post.title}</p>
              <p className="mt-1 text-sm text-neutral-600">{post.body}</p>
            </article>
          ))}
        </div>
      );
    }

    if (activeTab === "todos") {
      const todos = todosQuery.data?.todos ?? [];
      if (todos.length === 0) {
        return (
          <Empty
            title="No todos"
            description="This user does not have any todos."
          />
        );
      }

      return (
        <div className="space-y-2">
          {todos.map((todo) => (
            <article
              key={todo.id}
              className="rounded-lg border border-border bg-card p-4"
            >
              <p className="text-sm font-medium text-foreground">{todo.todo}</p>
              <p className="mt-1 text-xs text-neutral-500">
                Status: {todo.completed ? "Completed" : "Pending"}
              </p>
            </article>
          ))}
        </div>
      );
    }

    const carts = cartsQuery.data?.carts ?? [];
    if (carts.length === 0) {
      return (
        <Empty
          title="No carts"
          description="This user does not have any carts."
        />
      );
    }

    return (
      <div className="space-y-2">
        {carts.map((cart) => (
          <article
            key={cart.id}
            className="rounded-lg border border-border bg-card p-4"
          >
            <p className="text-sm font-medium text-foreground">Cart #{cart.id}</p>
            <p className="mt-1 text-xs text-neutral-500">
              {cart.totalProducts} products, {cart.totalQuantity} items
            </p>
            <p className="mt-1 text-sm text-neutral-700">Total: ${cart.total}</p>
          </article>
        ))}
      </div>
    );
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={usersHref}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-800 shadow-sm transition-colors duration-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to users
        </Link>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            void userQuery.refetch();
          }}
          disabled={userQuery.isFetching}
        >
          Refresh details
        </Button>
      </div>

      <header className="rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar
            className="h-20 w-20 border border-border"
            src={user.image}
            name={fullName}
            alt={`${fullName} avatar`}
            fallbackImageSrc="/images/avatar-fallback.png"
          />
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">{fullName}</h1>
            <p className="text-sm text-neutral-500">@{user.username || "unknown"}</p>
          </div>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <DetailItem label="Email" value={user.email || "N/A"} />
        <DetailItem label="Phone" value={user.phone || "N/A"} />
        <DetailItem label="Age" value={user.age ?? "N/A"} />
        <DetailItem label="Gender" value={user.gender || "N/A"} />
        <DetailItem label="Birth Date" value={toDateLabel(user.birthDate)} />
        <DetailItem label="Blood Group" value={user.bloodGroup || "N/A"} />
        <DetailItem label="Company" value={company || "N/A"} />
        <DetailItem label="Address" value={address || "N/A"} />
        <DetailItem label="Role" value={user.role || "N/A"} />
      </section>

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={activeTab === "posts" ? "primary" : "secondary"}
            onClick={() => setActiveTab("posts")}
          >
            Posts
          </Button>
          <Button
            size="sm"
            variant={activeTab === "todos" ? "primary" : "secondary"}
            onClick={() => setActiveTab("todos")}
          >
            Todos
          </Button>
          <Button
            size="sm"
            variant={activeTab === "carts" ? "primary" : "secondary"}
            onClick={() => setActiveTab("carts")}
          >
            Carts
          </Button>
        </div>

        {renderResourcePanel()}
      </section>
    </section>
  );
}

