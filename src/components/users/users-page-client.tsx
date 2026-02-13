"use client";

import { RefreshCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import ErrorState from "@/src/components/common/error-state";
import DeleteUserDialog from "@/src/components/users/delete-user-dialog";
import UserFormDialog from "@/src/components/users/user-form-dialog";
import UsersTable, {
  UsersTableEmpty,
  UsersTableSkeleton
} from "@/src/components/users/users-table";
import UsersToolbar from "@/src/components/users/users-toolbar";
import { Button } from "@/src/components/ui/button/button";
import Pagination from "@/src/components/ui/pagination/pagination";
import { useUsersListFilters } from "@/hooks/use-users-list-filters";
import { useUsersMutations } from "@/hooks/use-users-mutations";
import { useUsersQuery } from "@/hooks/use-users-query";
import type { CreateUserPayload, UpdateUserPayload, User } from "@/types/users";

type UsersPageClientProps = {
  title?: string;
  subtitle?: string;
};

export default function UsersPageClient({
  title = "Users",
  subtitle = "Manage users with server search/filter/sort, URL-based pagination, and full CRUD actions."
}: UsersPageClientProps) {
  const {
    filters,
    searchInput,
    setSearchInput,
    setFilterKey,
    setFilterValue,
    setSort,
    setPage,
    setPageSize,
    clearAll,
    hasActiveFilters
  } = useUsersListFilters({ debounceMs: 400 });

  const usersQuery = useUsersQuery(
    {
      q: filters.q || undefined,
      filterKey: filters.filterKey,
      filterValue: filters.filterValue,
      page: filters.page,
      pageSize: filters.pageSize,
      sortBy: filters.sortBy,
      order: filters.order
    },
    {
      meta: {
        toastError: false
      }
    }
  );

  const { addUserMutation, updateUserMutation, deleteUserMutation } = useUsersMutations();
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  const users = usersQuery.data?.users ?? [];
  const total = usersQuery.data?.total ?? 0;
  const isInitialLoading = usersQuery.isLoading && !usersQuery.data;
  const isInitialError = usersQuery.isError && !usersQuery.data;
  const isFormSubmitting = addUserMutation.isPending || updateUserMutation.isPending;
  const isDeleteSubmitting = deleteUserMutation.isPending;

  useEffect(() => {
    if (!usersQuery.data) {
      return;
    }

    const maxPage = Math.max(1, Math.ceil(usersQuery.data.total / filters.pageSize));
    if (filters.page > maxPage) {
      setPage(maxPage, { replace: true });
    }
  }, [filters.page, filters.pageSize, setPage, usersQuery.data]);

  const dataSourceNote = useMemo(() => {
    if (usersQuery.data?.source === "search-client-filter") {
      return "DummyJSON does not combine /users/search with /users/filter server-side. Search is applied first and filter is applied client-side.";
    }

    if (usersQuery.data?.source === "filter-client-filter") {
      return "DummyJSON /users/filter supports one key/value at a time. Extra filters are applied client-side.";
    }

    return null;
  }, [usersQuery.data?.source]);

  function openCreateDialog() {
    setEditingUser(null);
    setFormOpen(true);
  }

  function openEditDialog(user: User) {
    setEditingUser(user);
    setFormOpen(true);
  }

  async function handleFormSubmit(payload: CreateUserPayload | UpdateUserPayload) {
    if (editingUser) {
      await updateUserMutation.mutateAsync({
        userId: editingUser.id,
        payload: payload as UpdateUserPayload,
        method: "PATCH"
      });
    } else {
      await addUserMutation.mutateAsync(payload as CreateUserPayload);
    }

    setFormOpen(false);
    setEditingUser(null);
  }

  async function handleDeleteConfirm() {
    if (!deletingUser) {
      return;
    }

    await deleteUserMutation.mutateAsync(deletingUser.id);
    setDeletingUser(null);
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
          <p className="text-sm text-neutral-500">{subtitle}</p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            void usersQuery.refetch();
          }}
          leftIcon={<RefreshCcw className="h-4 w-4" />}
          disabled={usersQuery.isFetching}
        >
          Refresh
        </Button>
      </header>

      <UsersToolbar
        searchValue={searchInput}
        onSearchValueChange={setSearchInput}
        filterKey={filters.filterKey}
        filterValue={filters.filterValue}
        onFilterKeyChange={setFilterKey}
        onFilterValueChange={setFilterValue}
        sortBy={filters.sortBy}
        order={filters.order}
        onSortChange={setSort}
        onClearFilters={clearAll}
        onAddUser={openCreateDialog}
        disableClear={!hasActiveFilters}
      />

      {dataSourceNote ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {dataSourceNote}
        </p>
      ) : null}

      {usersQuery.isFetching && !isInitialLoading ? (
        <p className="text-xs text-neutral-500">Updating results...</p>
      ) : null}

      {isInitialLoading ? <UsersTableSkeleton /> : null}

      {isInitialError ? (
        <ErrorState
          title="Could not load users"
          message={
            usersQuery.error instanceof Error
              ? usersQuery.error.message
              : "Please try again. If this keeps happening, check your network connection."
          }
          onRetry={() => {
            void usersQuery.refetch();
          }}
        />
      ) : null}

      {!isInitialLoading && !isInitialError ? (
        <>
          {total === 0 ? (
            <UsersTableEmpty onClearFilters={clearAll} />
          ) : (
            <UsersTable
              users={users}
              onEditUser={openEditDialog}
              onDeleteUser={setDeletingUser}
            />
          )}

          <Pagination
            page={filters.page}
            pageSize={filters.pageSize}
            total={total}
            layout="table"
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            disabled={usersQuery.isFetching}
          />
        </>
      ) : null}

      <UserFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) {
            setEditingUser(null);
          }
        }}
        mode={editingUser ? "edit" : "create"}
        user={editingUser}
        isSubmitting={isFormSubmitting}
        onSubmit={handleFormSubmit}
      />

      <DeleteUserDialog
        open={Boolean(deletingUser)}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingUser(null);
          }
        }}
        user={deletingUser}
        isDeleting={isDeleteSubmitting}
        onConfirm={handleDeleteConfirm}
      />
    </section>
  );
}

