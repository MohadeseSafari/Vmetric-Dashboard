"use client";

import { useState } from "react";
import TableActions from "@/src/components/common/table-actions";
import UserDetailsModal from "@/src/components/users/user-details-modal";
import { Avatar } from "@/src/components/ui/avatar/avatar";
import { Button } from "@/src/components/ui/button/button";
import { Empty } from "@/src/components/ui/empty/empty";
import { Skeleton } from "@/src/components/ui/skeleton/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/src/components/ui/table/table";
import type { User } from "@/types/users";

type UsersTableProps = {
  users: User[];
  onEditUser: (user: User) => void;
  onDeleteUser: (user: User) => void;
};

type UsersTableSkeletonProps = {
  rows?: number;
};

type UsersTableEmptyProps = {
  onClearFilters: () => void;
};

function toDisplayName(user: User) {
  const fullName = `${user.firstName} ${user.lastName}`.trim();
  return fullName || user.username || "Unnamed user";
}

function toRoleLabel(user: User) {
  return user.role?.trim() || "N/A";
}

function toCompanyLabel(user: User) {
  return user.company?.name?.trim() || user.address?.city?.trim() || "N/A";
}

export default function UsersTable({
  users,
  onEditUser,
  onDeleteUser
}: UsersTableProps) {
  const [viewingUserId, setViewingUserId] = useState<number | null>(null);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className="w-[56px]">Avatar</TableHead>
            <TableHead className="w-[160px]">Full Name</TableHead>
            <TableHead className="w-[200px]">Email</TableHead>
            <TableHead className="w-[96px]">Role</TableHead>
            <TableHead className="w-[120px]">Company</TableHead>
            <TableHead className="w-[90px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {users.map((user) => {
            const fullName = toDisplayName(user);
            const emailLabel = user.email?.trim() || "N/A";
            const roleLabel = toRoleLabel(user);
            const companyLabel = toCompanyLabel(user);

            return (
              <TableRow key={user.id}>
                <TableCell className="w-[56px]">
                  <Avatar
                    className="h-10 w-10 border border-border"
                    src={user.image}
                    name={fullName}
                    alt={`${fullName} avatar`}
                    fallbackImageSrc="/images/avatar-fallback.png"
                  />
                </TableCell>

                <TableCell className="w-[160px]">
                  <p className="truncate font-medium text-foreground" title={fullName}>
                    {fullName}
                  </p>
                </TableCell>

                <TableCell className="w-[200px]">
                  <p className="truncate text-neutral-700 dark:text-white" title={emailLabel}>
                    {emailLabel}
                  </p>
                </TableCell>

                <TableCell className="w-[96px]">
                  <p className="truncate capitalize text-neutral-700 dark:text-white" title={roleLabel}>
                    {roleLabel}
                  </p>
                </TableCell>

                <TableCell className="w-[120px]">
                  <p className="truncate text-neutral-700 dark:text-white" title={companyLabel}>
                    {companyLabel}
                  </p>
                </TableCell>

                <TableCell className="w-[90px]">
                  <TableActions
                    onView={() => setViewingUserId(user.id)}
                    onEdit={() => onEditUser(user)}
                    onDelete={() => onDeleteUser(user)}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      <UserDetailsModal
        open={viewingUserId !== null}
        onOpenChange={(open) => {
          if (!open) {
            setViewingUserId(null);
          }
        }}
        userId={viewingUserId}
      />
    </div>
  );
}

export function UsersTableSkeleton({ rows = 10 }: UsersTableSkeletonProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className="w-[56px]">Avatar</TableHead>
            <TableHead className="w-[160px]">Full Name</TableHead>
            <TableHead className="w-[200px]">Email</TableHead>
            <TableHead className="w-[96px]">Role</TableHead>
            <TableHead className="w-[120px]">Company</TableHead>
            <TableHead className="w-[90px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: rows }, (_, index) => (
            <TableRow key={index}>
              <TableCell className="w-[56px]">
                <Skeleton className="h-10 w-10 rounded-full" />
              </TableCell>

              <TableCell className="w-[160px]">
                <Skeleton className="h-4 w-36" />
              </TableCell>

              <TableCell className="w-[200px]">
                <Skeleton className="h-4 w-48" />
              </TableCell>

              <TableCell className="w-[96px]">
                <Skeleton className="h-4 w-16" />
              </TableCell>

              <TableCell className="w-[120px]">
                <Skeleton className="h-4 w-24" />
              </TableCell>

              <TableCell className="w-[90px]">
                <div className="ml-auto flex items-center justify-end gap-1">
                  <Skeleton className="h-8 w-8 rounded-md" />
                  <Skeleton className="h-8 w-8 rounded-md" />
                  <Skeleton className="h-8 w-8 rounded-md" />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function UsersTableEmpty({ onClearFilters }: UsersTableEmptyProps) {
  return (
    <Empty
      title="No users found"
      description="Try changing the search/filter values or clear filters to load all users."
      action={
        <Button variant="secondary" onClick={onClearFilters}>
          Clear filters
        </Button>
      }
    />
  );
}

